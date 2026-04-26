import pandas as pd
from sqlalchemy.orm import Session
from app.models_db import Customer, Loan, Transaction
from fastapi import HTTPException

def build_credit_features(db: Session, loan_id: int) -> pd.DataFrame:
    loan = db.query(Loan).filter(Loan.id == loan_id).first()
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")
        
    customer = loan.customer
    
    # Calculate transaction history features
    txns = db.query(Transaction).filter(Transaction.loan_id == loan_id).all()
    avg_repayment = 0.0
    if txns:
        repayments = [t.amount for t in txns if t.txn_type == "repayment"]
        if repayments:
            avg_repayment = sum(repayments) / len(repayments)

    collateral_coverage = loan.collateral_value / loan.sanction_amount if loan.sanction_amount > 0 else 0
    utilisation = loan.outstanding_amount / loan.sanction_amount if loan.sanction_amount > 0 else 0

    features = {
        "turnover": customer.turnover or 0.0,
        "vintage_months": customer.vintage_months or 0,
        "banking_surrogate_score": customer.banking_surrogate_score or 0.0,
        "sanction_amount": loan.sanction_amount or 0.0,
        "outstanding_amount": loan.outstanding_amount or 0.0,
        "secured_flag": 1 if loan.secured_flag else 0,
        "collateral_coverage": collateral_coverage,
        "utilisation": utilisation,
        "avg_repayment": avg_repayment,
        "tenor_months": loan.tenor_months or 0
    }
    return pd.DataFrame([features])

def build_fraud_features(db: Session, txn_id: int) -> pd.DataFrame:
    txn = db.query(Transaction).filter(Transaction.id == txn_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
        
    loan = txn.loan
    
    # Simple relative amount
    amount_vs_sanction = txn.amount / loan.sanction_amount if loan.sanction_amount > 0 else 0
    
    channel_numeric = 0
    if txn.channel == "fintech_partner":
        channel_numeric = 1
    elif txn.channel == "online_portal":
        channel_numeric = 2

    features = {
        "txn_amount": txn.amount,
        "amount_vs_sanction": amount_vs_sanction,
        "channel_numeric": channel_numeric,
        "outstanding_amount": loan.outstanding_amount or 0.0
    }
    return pd.DataFrame([features])

def build_segment_features(db: Session, customer_id: int) -> pd.DataFrame:
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    sector_map = {"manufacturing": 0, "services": 1, "trading": 2}
    
    features = {
        "sector_numeric": sector_map.get(customer.sector, 3),
        "turnover": customer.turnover or 0.0,
        "vintage_months": customer.vintage_months or 0,
        "banking_surrogate_score": customer.banking_surrogate_score or 0.0
    }
    return pd.DataFrame([features])
