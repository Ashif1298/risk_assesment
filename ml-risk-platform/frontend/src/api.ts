import { DashboardOverviewResponse, CreditScoreResponse, FraudCheckResponse, MonitoringSummaryResponse, BatchEvaluationResponse } from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export async function fetchDashboardOverview(): Promise<DashboardOverviewResponse> {
  const res = await fetch(`${API_BASE}/dashboard/overview`);
  if (!res.ok) throw new Error('Failed to fetch dashboard overview');
  return res.json();
}

export async function scoreCredit(loanId: number): Promise<CreditScoreResponse> {
  const res = await fetch(`${API_BASE}/credit-score`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loan_id: loanId })
  });
  if (!res.ok) throw new Error('Failed to score credit');
  return res.json();
}

export async function checkFraud(txnId: number): Promise<FraudCheckResponse> {
  const res = await fetch(`${API_BASE}/fraud-check`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ txn_id: txnId })
  });
  if (!res.ok) throw new Error('Failed to check fraud');
  return res.json();
}

export async function fetchMonitoringSummary(): Promise<MonitoringSummaryResponse> {
    const res = await fetch(`${API_BASE}/monitoring/summary?days=30`);
    if (!res.ok) throw new Error('Failed to fetch monitoring summary');
    return res.json();
}

export async function uploadBatch(file: File): Promise<BatchEvaluationResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/batch-evaluate`, {
    method: 'POST',
    body: formData, // the browser will automatically set 'multipart/form-data'
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    const detail = errBody?.detail || `Server error (${res.status})`;
    throw new Error(detail);
  }
  return res.json();
}

export async function fetchBatchHistory(): Promise<{ batches: any[] }> {
    const res = await fetch(`${API_BASE}/batches`);
    if (!res.ok) throw new Error('Failed to fetch batch history');
    return res.json();
}

export function getBatchDownloadUrl(batchId: number): string {
    return `${API_BASE}/batches/${batchId}/download`;
}

export function getDashboardExportUrl(): string {
    return `${API_BASE}/dashboard/export`;
}

export async function createApplication(data: any): Promise<any> {
    const res = await fetch(`${API_BASE}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create application');
    return res.json();
}
