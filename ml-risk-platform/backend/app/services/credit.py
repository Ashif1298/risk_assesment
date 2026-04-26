from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models_db import ModelOutput, Loan
from app.core.features import build_credit_features
from app.services.utils_ml import score_credit, explain_credit
from app.schemas import CreditScoreResponse, ReasonCode

def process_credit_score(db: Session, loan_id: int) -> CreditScoreResponse:
    loan = db.query(Loan).filter(Loan.id == loan_id).first()
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")

    # 1. Build features
    features_df = build_credit_features(db, loan_id)

    # 2. Score with ML
    pd_val, lgd, ead, expected_loss = score_credit(
        features_df, 
        loan.secured_flag, 
        loan.collateral_value or 0.0, 
        loan.outstanding_amount or 0.0
    )

    # 3. Explain
    reasons = explain_credit(features_df)

    # 4. Save to DB
    output = ModelOutput(
        customer_id=loan.customer_id,
        loan_id=loan_id,
        model_name="credit_pd_v1",
        output_type="credit",
        pd=pd_val,
        lgd=lgd,
        ead=ead,
        expected_loss=expected_loss,
        extra={"top_reasons": reasons}
    )
    db.add(output)
    db.commit()

    return CreditScoreResponse(
        loan_id=loan_id,
        pd=pd_val,
        lgd=lgd,
        ead=ead,
        expected_loss=expected_loss,
        segment=loan.customer.segment,
        top_reasons=[ReasonCode(**r) for r in reasons]
    )
