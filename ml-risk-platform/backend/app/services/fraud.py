from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models_db import ModelOutput, Transaction
from app.core.features import build_fraud_features
from app.services.utils_ml import score_fraud, explain_fraud
from app.schemas import FraudCheckResponse, ReasonCode

def process_fraud_check(db: Session, txn_id: int) -> FraudCheckResponse:
    txn = db.query(Transaction).filter(Transaction.id == txn_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    # 1. Build features
    features_df = build_fraud_features(db, txn_id)

    # 2. Score
    anomaly_score, is_anomaly = score_fraud(features_df)

    # 3. Explain
    reasons = explain_fraud(features_df)

    # 4. Save output
    output = ModelOutput(
        loan_id=txn.loan_id,
        txn_id=txn_id,
        model_name="fraud_v1",
        output_type="fraud",
        score=anomaly_score,
        extra={"is_anomaly": is_anomaly, "top_reasons": reasons}
    )
    db.add(output)
    db.commit()

    return FraudCheckResponse(
        txn_id=txn_id,
        anomaly_score=anomaly_score,
        is_anomaly=is_anomaly,
        top_reasons=[ReasonCode(**r) for r in reasons]
    )
