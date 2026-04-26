from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

# Requests
class CreditScoreRequest(BaseModel):
    loan_id: int

class FraudCheckRequest(BaseModel):
    txn_id: int

class SegmentRequest(BaseModel):
    customer_id: int

class ExperimentRequest(BaseModel):
    customer_id: int
    experiment_name: str

# Responses
class ReasonCode(BaseModel):
    feature: str
    direction: str
    impact: float

class CreditScoreResponse(BaseModel):
    loan_id: int
    pd: float
    lgd: float
    ead: float
    expected_loss: float
    segment: Optional[str]
    top_reasons: List[ReasonCode]

class FraudCheckResponse(BaseModel):
    txn_id: int
    anomaly_score: float
    is_anomaly: bool
    top_reasons: List[ReasonCode]

class SegmentResponse(BaseModel):
    customer_id: int
    segment: str

class ExperimentResponse(BaseModel):
    customer_id: int
    experiment_name: str
    variant: str

class LoanOverview(BaseModel):
    loan_id: int
    customer_name: str
    segment: Optional[str]
    pd: Optional[float]
    expected_loss: Optional[float]
    latest_fraud_score: Optional[float]
    scheme: str
    secured_flag: bool

class DashboardOverviewResponse(BaseModel):
    loans: List[LoanOverview]

class MonitoringSummaryResponse(BaseModel):
    avg_predicted_pd: float
    realised_default_rate: float
    fraud_hit_rate: float
    total_loans_monitored: int
    total_txns_monitored: int

class BatchRowResult(BaseModel):
    row_index: int
    customer_name: str
    pd: float
    lgd: float
    ead: float
    expected_loss: float

class BatchEvaluationResponse(BaseModel):
    total_processed: int
    results: List[BatchRowResult]
    batch_id: Optional[int] = None

class BatchSummary(BaseModel):
    id: int
    filename: str
    created_at: datetime
    total_processed: int

class BatchHistoryResponse(BaseModel):
    batches: List[BatchSummary]

class ApplicationRequest(BaseModel):
    customer_name: str
    turnover: float
    vintage_months: int
    banking_surrogate_score: float
    sanction_amount: float
    outstanding_amount: float
    secured_flag: bool
    collateral_value: float
    scheme: str = "Standard"
    sector: str = "General"
    constitution: str = "Company"
