export interface ReasonCode {
  feature: string;
  direction: 'good' | 'bad';
  impact: number;
}

export interface LoanOverview {
  loan_id: number;
  customer_name: string;
  segment?: string;
  pd?: number;
  expected_loss?: number;
  latest_fraud_score?: number;
  scheme: string;
  secured_flag: boolean;
}

export interface DashboardOverviewResponse {
  loans: LoanOverview[];
}

export interface CreditScoreResponse {
  loan_id: number;
  pd: number;
  lgd: number;
  ead: number;
  expected_loss: number;
  segment?: string;
  top_reasons: ReasonCode[];
}

export interface FraudCheckResponse {
  txn_id: number;
  anomaly_score: number;
  is_anomaly: boolean;
  top_reasons: ReasonCode[];
}

export interface MonitoringSummaryResponse {
  avg_predicted_pd: number;
  realised_default_rate: number;
  fraud_hit_rate: number;
  total_loans_monitored: number;
  total_txns_monitored: number;
}

export interface BatchRowResult {
  row_index: number;
  customer_name: string;
  pd: number;
  lgd: number;
  ead: number;
  expected_loss: number;
}

export interface BatchEvaluationResponse {
  total_processed: number;
  results: BatchRowResult[];
}
