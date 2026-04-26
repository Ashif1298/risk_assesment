from sqlalchemy.orm import Session
from app.models_db import ModelOutput
from app.schemas import ExperimentResponse
import hashlib

def process_experiment(db: Session, customer_id: int, experiment_name: str) -> ExperimentResponse:
    # Deterministic assignment using hash
    hash_str = f"{customer_id}_{experiment_name}".encode('utf-8')
    assignment = int(hashlib.md5(hash_str).hexdigest(), 16) % 2
    variant = "A" if assignment == 0 else "B"

    output = ModelOutput(
        customer_id=customer_id,
        model_name="ab_testing_v1",
        output_type="experiment",
        extra={"experiment": experiment_name, "variant": variant}
    )
    db.add(output)
    db.commit()

    return ExperimentResponse(
        customer_id=customer_id,
        experiment_name=experiment_name,
        variant=variant
    )
