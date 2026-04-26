from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models_db import ModelOutput, Customer
from app.core.features import build_segment_features
from app.services.utils_ml import segment_customer
from app.schemas import SegmentResponse

def process_segment(db: Session, customer_id: int) -> SegmentResponse:
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # 1. Build features
    features_df = build_segment_features(db, customer_id)

    # 2. Predict segment
    segment_label = segment_customer(features_df)

    # 3. Update customer table
    customer.segment = segment_label
    
    # 4. Save output
    output = ModelOutput(
        customer_id=customer_id,
        model_name="segment_v1",
        output_type="segment",
        extra={"assigned_segment": segment_label}
    )
    db.add(output)
    db.commit()

    return SegmentResponse(
        customer_id=customer_id,
        segment=segment_label
    )
