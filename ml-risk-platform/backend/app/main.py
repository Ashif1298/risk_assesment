import os
import json
from fastapi import FastAPI, Depends, File, UploadFile, HTTPException
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta
import pandas as pd
from fastapi.responses import Response, StreamingResponse
import io
import pdfplumber

from app.core.db import get_db, engine, Base
from app.schemas import (
    CreditScoreRequest, CreditScoreResponse,
    FraudCheckRequest, FraudCheckResponse,
    SegmentRequest, SegmentResponse,
    ExperimentRequest, ExperimentResponse,
    DashboardOverviewResponse, LoanOverview,
    MonitoringSummaryResponse, BatchEvaluationResponse, BatchRowResult,
    BatchHistoryResponse, BatchSummary, ApplicationRequest
)
from app.models_db import Loan, Customer, ModelOutput, Transaction, BatchEvaluation, BatchResult
from app.services.credit import process_credit_score
from app.services.fraud import process_fraud_check
from app.services.segment import process_segment
from app.services.experiment import process_experiment
from app.services.utils_ml import score_credit
from app.services.reports import generate_risk_pdf

# Initialize DB structure statically if needed. 
# Base.metadata.create_all(bind=engine) is handled typically by alembic or a startup script

app = FastAPI(title="MSME Risk Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    print("Database synced.")

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/credit-score", response_model=CreditScoreResponse)
def credit_score(request: CreditScoreRequest, db: Session = Depends(get_db)):
    return process_credit_score(db, request.loan_id)

@app.post("/fraud-check", response_model=FraudCheckResponse)
def fraud_check(request: FraudCheckRequest, db: Session = Depends(get_db)):
    return process_fraud_check(db, request.txn_id)

@app.post("/segment", response_model=SegmentResponse)
def segment(request: SegmentRequest, db: Session = Depends(get_db)):
    return process_segment(db, request.customer_id)

@app.post("/experiment", response_model=ExperimentResponse)
def experiment(request: ExperimentRequest, db: Session = Depends(get_db)):
    return process_experiment(db, request.customer_id, request.experiment_name)

@app.get("/dashboard/overview", response_model=DashboardOverviewResponse)
def dashboard_overview(db: Session = Depends(get_db)):
    loans = db.query(Loan).all()
    result = []
    for loan in loans:
        # Fetch latest PD / EL from model_outputs
        latest_credit = db.query(ModelOutput).filter(
            ModelOutput.loan_id == loan.id, 
            ModelOutput.output_type == "credit"
        ).order_by(ModelOutput.created_at.desc()).first()
        
        # Fetch latest transaction fraud score
        txns = db.query(Transaction.id).filter(Transaction.loan_id == loan.id).all()
        txn_ids = [t[0] for t in txns]
        latest_fraud = db.query(ModelOutput).filter(
            ModelOutput.txn_id.in_(txn_ids),
            ModelOutput.output_type == "fraud"
        ).order_by(ModelOutput.created_at.desc()).first() if txn_ids else None

        result.append(LoanOverview(
            loan_id=loan.id,
            customer_name=loan.customer.name,
            segment=loan.customer.segment,
            pd=latest_credit.pd if latest_credit else None,
            expected_loss=latest_credit.expected_loss if latest_credit else None,
            latest_fraud_score=latest_fraud.score if latest_fraud else None,
            scheme=loan.scheme,
            secured_flag=loan.secured_flag
        ))
    return {"loans": result}

@app.post("/batch-evaluate", response_model=BatchEvaluationResponse)
async def batch_evaluate(file: UploadFile = File(...), db: Session = Depends(get_db)):
    contents = await file.read()
    filename = (file.filename or "").lower()
    
    df = parse_uploaded_file(contents, filename)
    
    # Validate required columns
    required_cols = {"turnover", "vintage_months", "banking_surrogate_score",
                     "sanction_amount", "outstanding_amount", "secured_flag", "collateral_value"}
    missing = required_cols - set(df.columns)
    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {', '.join(sorted(missing))}. "
                   f"Required columns are: {', '.join(sorted(required_cols | {'customer_name'}))}"
        )
    
    # Create Batch Evaluation Record
    batch = BatchEvaluation(filename=filename, total_processed=len(df))
    db.add(batch)
    db.flush() # Get ID
    
    results = []
    for index, row in df.iterrows():
        # Build features inline for the batch to bypass DB
        features = {
            "turnover": float(row.get("turnover", 0.0)),
            "vintage_months": int(row.get("vintage_months", 0)),
            "banking_surrogate_score": float(row.get("banking_surrogate_score", 0.0)),
            "sanction_amount": float(row.get("sanction_amount", 0.0)),
            "outstanding_amount": float(row.get("outstanding_amount", 0.0)),
            "secured_flag": 1 if int(row.get("secured_flag", 0)) == 1 else 0,
            "collateral_coverage": float(row.get("collateral_value", 0.0)) / max(float(row.get("sanction_amount", 1.0)), 1.0),
            "utilisation": float(row.get("outstanding_amount", 0.0)) / max(float(row.get("sanction_amount", 1.0)), 1.0),
            "avg_repayment": 0.0,
            "tenor_months": 12
        }
        features_df = pd.DataFrame([features])
        
        pd_val, lgd, ead, expected_loss = score_credit(
            features_df, 
            features["secured_flag"] == 1, 
            float(row.get("collateral_value", 0.0)),
            features["outstanding_amount"]
        )
        
        batch_res = BatchResult(
            batch_id=batch.id,
            row_index=int(index),
            customer_name=str(row.get("customer_name", f"Row {index}")),
            pd=pd_val,
            lgd=lgd,
            ead=ead,
            expected_loss=expected_loss
        )
        db.add(batch_res)
        
        results.append(BatchRowResult(
            row_index=int(index),
            customer_name=batch_res.customer_name,
            pd=pd_val,
            lgd=lgd,
            ead=ead,
            expected_loss=expected_loss
        ))
    
    db.commit()
    return BatchEvaluationResponse(total_processed=len(results), results=results, batch_id=batch.id)

@app.get("/batches", response_model=BatchHistoryResponse)
def get_batches(db: Session = Depends(get_db)):
    batches = db.query(BatchEvaluation).order_by(BatchEvaluation.created_at.desc()).all()
    return {"batches": batches}

@app.get("/batches/{batch_id}/download")
def download_batch_csv(batch_id: int, db: Session = Depends(get_db)):
    batch = db.query(BatchEvaluation).filter(BatchEvaluation.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    
    results = db.query(BatchResult).filter(BatchResult.batch_id == batch_id).all()
    data = []
    for r in results:
        data.append({
            "Customer Name": r.customer_name,
            "PD": f"{r.pd:.2%}",
            "LGD": f"{r.lgd:.2%}",
            "EAD": r.ead,
            "Expected Loss": r.expected_loss,
            "Recommendation": "ESCALATE" if r.pd > 0.05 else "CLEARANCE"
        })
    
    df = pd.DataFrame(data)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    
    return Response(
        content=stream.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=batch_{batch_id}_results.csv"}
    )

@app.get("/batch-results/{result_id}/report")
def get_batch_row_report(result_id: int, db: Session = Depends(get_db)):
    res = db.query(BatchResult).filter(BatchResult.id == result_id).first()
    if not res:
        # Check if it's a batch result or a standard model output
        raise HTTPException(status_code=404, detail="Result not found")
    
    report_data = {
        "customer_name": res.customer_name,
        "pd": res.pd,
        "lgd": res.lgd,
        "ead": res.ead,
        "expected_loss": res.expected_loss,
        "date": res.batch.created_at.strftime("%Y-%m-%d %H:%M")
    }
    
    pdf_bytes = generate_risk_pdf(report_data)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=risk_report_{result_id}.pdf"}
    )

@app.post("/applications")
def add_application(req: ApplicationRequest, db: Session = Depends(get_db)):
    # 1. Create Customer
    customer = Customer(
        name=req.customer_name,
        turnover=req.turnover,
        vintage_months=req.vintage_months,
        banking_surrogate_score=req.banking_surrogate_score,
        constitution=req.constitution,
        sector=req.sector
    )
    db.add(customer)
    db.flush()
    
    # 2. Create Loan
    loan = Loan(
        customer_id=customer.id,
        product_type="term_loan",
        sanction_amount=req.sanction_amount,
        outstanding_amount=req.outstanding_amount,
        tenor_months=12,
        secured_flag=req.secured_flag,
        collateral_value=req.collateral_value,
        scheme=req.scheme,
        status="active"
    )
    db.add(loan)
    db.commit()
    
    return {"status": "success", "loan_id": loan.id}

@app.get("/dashboard/export")
def export_ledger(db: Session = Depends(get_db)):
    loans = db.query(Loan).all()
    data = []
    for l in loans:
        # Get latest PD
        latest = db.query(ModelOutput).filter(
            ModelOutput.loan_id == l.id,
            ModelOutput.output_type == "credit"
        ).order_by(ModelOutput.created_at.desc()).first()
        
        data.append({
            "Customer Name": l.customer.name,
            "Scheme": l.scheme,
            "Sanction Amount": l.sanction_amount,
            "Outstanding": l.outstanding_amount,
            "PD Score": f"{latest.pd:.4f}" if latest else "N/A",
            "Risk Level": "High" if (latest and latest.pd > 0.05) else "Low"
        })
    
    df = pd.DataFrame(data)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    return Response(
        content=stream.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=portfolio_ledger.csv"}
    )


def parse_uploaded_file(contents: bytes, filename: str) -> pd.DataFrame:
    """Parse uploaded file into a DataFrame. Supports CSV, Excel, JSON, and PDF."""
    
    if filename.endswith(".csv"):
        return pd.read_csv(io.BytesIO(contents))
    
    elif filename.endswith((".xlsx", ".xls")):
        return pd.read_excel(io.BytesIO(contents), engine="openpyxl")
    
    elif filename.endswith(".json"):
        data = json.loads(contents.decode("utf-8"))
        # Support both array-of-objects and {"data": [...]} formats
        if isinstance(data, list):
            return pd.DataFrame(data)
        elif isinstance(data, dict) and "data" in data:
            return pd.DataFrame(data["data"])
        else:
            return pd.DataFrame([data])
    
    elif filename.endswith(".pdf"):
        try:
            with pdfplumber.open(io.BytesIO(contents)) as pdf:
                all_tables = []
                for page in pdf.pages:
                    tables = page.extract_tables()
                    for table in tables:
                        if table and len(table) > 1:
                            # First row is the header
                            header = [str(c).strip().lower().replace(" ", "_") for c in table[0]]
                            rows = table[1:]
                            page_df = pd.DataFrame(rows, columns=header)
                            all_tables.append(page_df)
                
                if not all_tables:
                    raise HTTPException(
                        status_code=400,
                        detail="No tables found in the PDF. Please ensure the PDF contains a properly formatted table with column headers."
                    )
                
                df = pd.concat(all_tables, ignore_index=True)
                # Convert numeric columns
                numeric_cols = ["turnover", "vintage_months", "banking_surrogate_score",
                                "sanction_amount", "outstanding_amount", "secured_flag", "collateral_value"]
                for col in numeric_cols:
                    if col in df.columns:
                        df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0)
                return df
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {str(e)}")
    
    else:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format: '{filename.split('.')[-1]}'. Supported formats: CSV, Excel (.xlsx/.xls), JSON, PDF."
        )

@app.get("/monitoring/summary", response_model=MonitoringSummaryResponse)
def monitoring_summary(days: int = 30, db: Session = Depends(get_db)):
    cutoff = datetime.utcnow() - timedelta(days=days)
    
    # Simple drift metric mock
    credit_outputs = db.query(ModelOutput).filter(
        ModelOutput.output_type == "credit",
        ModelOutput.created_at >= cutoff
    ).all()
    
    avg_pd = sum(c.pd for c in credit_outputs if c.pd is not None) / len(credit_outputs) if credit_outputs else 0.0
    
    # Realised default rate proxy
    loans = db.query(Loan).all()
    defaulted = len([l for l in loans if l.status in ["NPA", "written_off"]])
    realised_rate = defaulted / len(loans) if loans else 0.0
    
    return MonitoringSummaryResponse(
        avg_predicted_pd=avg_pd,
        realised_default_rate=realised_rate,
        fraud_hit_rate=0.0, # Simplification
        total_loans_monitored=len(credit_outputs),
        total_txns_monitored=0
    )
