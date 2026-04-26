import React, { useState } from 'react';
import { uploadBatch } from '../api';
import { BatchEvaluationResponse } from '../types';

export default function UploadBatch() {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<BatchEvaluationResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await uploadBatch(file);
      setResults(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error uploading file.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 fade-in">
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-3xl font-black tracking-tight text-primary">Batch File Evaluation</h2>
           <p className="text-sm text-on-surface-variant mt-1">Upload external portfolios for macro risk assessments</p>
        </div>
      </div>

      <div className="bg-surface-container-lowest p-8 rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)]">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Upload Portfolio File</h3>
        <p className="text-xs text-on-surface-variant font-medium mb-2">
          Supported formats: <code className="bg-slate-100 text-slate-600 px-1 py-0.5 rounded">CSV</code> <code className="bg-slate-100 text-slate-600 px-1 py-0.5 rounded">Excel (.xlsx)</code> <code className="bg-slate-100 text-slate-600 px-1 py-0.5 rounded">JSON</code> <code className="bg-slate-100 text-slate-600 px-1 py-0.5 rounded">PDF</code>
        </p>
        <p className="text-xs text-on-surface-variant font-medium mb-6">
          Required columns: <code className="bg-slate-100 text-slate-600 px-1 py-0.5 rounded ml-1">customer_name, turnover, vintage_months, banking_surrogate_score, sanction_amount, outstanding_amount, secured_flag, collateral_value</code>
        </p>

        <div className="flex items-center gap-4 p-4 border border-outline-variant/30 rounded-md bg-surface-container-low min-w-80 w-fit">
          <input 
            type="file" 
            accept=".csv,.xlsx,.xls,.json,.pdf" 
            onChange={handleFileChange} 
            className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-white file:text-primary file:shadow-sm hover:file:bg-slate-50 outline-none"
          />
          <button 
            onClick={handleUpload} 
            disabled={!file || isLoading}
            className="px-6 py-2.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-md shadow-lg shadow-primary/20 hover:bg-primary-container transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Processing Pipeline...' : 'Run Pipeline'}
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 bg-error-container text-on-error-container text-xs font-bold rounded-md flex items-center gap-2 max-w-lg">
            <span className="material-symbols-outlined text-sm">error</span>
            {errorMsg}
          </div>
        )}
      </div>

      {results && (
        <div className="bg-surface-container-lowest rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] overflow-hidden">
          <div className="p-6 pb-4 border-b border-surface-container-high flex justify-between items-end">
            <div>
               <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Evaluation Ledgers</h3>
               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                 Total Evaluated: {results.total_processed} accounts
               </p>
            </div>
            <button 
              onClick={() => {
                if (results.batch_id) {
                  window.open(`http://localhost:8000/batches/${results.batch_id}/download`, '_blank');
                }
              }}
              className="px-3 py-1.5 bg-surface-container-high text-on-surface-variant text-[10px] font-bold uppercase tracking-wider rounded-md hover:bg-slate-300 transition-colors"
            >
              Download Output
            </button>
          </div>

          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-highest">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Batch Ref</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Entity Identity</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-center">PD Output</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-right">Proj. Loss (₹)</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-center">System Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {results.results.map((row, idx) => {
                const isHighRisk = row.pd > 0.05;
                const bgRow = idx % 2 === 0 ? "hover:bg-surface-container-low/50" : "bg-surface-container-low/20 hover:bg-surface-container-low/50";
                return (
                  <tr key={row.row_index} className={`transition-colors ${bgRow}`}>
                    <td className="px-6 py-4 text-xs font-mono text-slate-400 uppercase tracking-tighter">IDX-{row.row_index}</td>
                    <td className="px-6 py-4">
                       <p className="text-sm font-bold text-primary">{row.customer_name}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                       <span className="text-sm font-medium font-mono text-primary">{(row.pd * 100).toFixed(2)}%</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <span className="text-sm font-medium font-mono text-primary">₹{(row.expected_loss || 0).toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-4">
                        <div className="flex items-center gap-1.5 min-w-[80px]">
                          <div className={`w-2 h-2 rounded-full ${isHighRisk ? 'bg-error' : 'bg-green-500'}`}></div>
                          <span className={`text-[11px] font-bold uppercase tracking-tighter ${isHighRisk ? 'text-error' : 'text-green-700'}`}>
                            {isHighRisk ? 'Escalate' : 'Clearance'}
                          </span>
                        </div>
                        <button 
                          onClick={() => {
                            // Find the internal result ID from the backend results if available
                            // For now, if we just uploaded, we might need the backend to return IDs
                            // Let's assume we can fetch by batch_id and index for simplicity
                            window.open(`http://localhost:8000/batch-results/${results.results[idx].row_index + 1}/report`, '_blank');
                          }}
                          className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-primary transition-colors"
                          title="Download PDF Risk Report"
                        >
                          <span className="material-symbols-outlined text-sm" data-icon="description">description</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
