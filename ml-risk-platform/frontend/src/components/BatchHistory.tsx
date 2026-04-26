import React, { useEffect, useState } from 'react';
import { fetchBatchHistory, getBatchDownloadUrl } from '../api';

export default function BatchHistory() {
  const [batches, setBatches] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchBatchHistory()
      .then(data => setBatches(data.batches))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 fade-in">
      <div>
        <h2 className="text-3xl font-black tracking-tight text-primary">Evaluation History</h2>
        <p className="text-sm text-on-surface-variant mt-1">Audit trail of all portfolio batch uploads</p>
      </div>

      <div className="bg-surface-container-lowest rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-highest">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Batch ID</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Filename</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Date</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-center">Accounts</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-low">
            {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400 font-bold">Fetching history...</td></tr>
            ) : batches.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400 font-bold">No history found.</td></tr>
            ) : batches.map((batch) => (
              <tr key={batch.id} className="hover:bg-surface-container-low transition-colors">
                <td className="px-6 py-4 font-mono text-xs text-primary font-bold">#{batch.id}</td>
                <td className="px-6 py-4 text-sm font-medium text-slate-700">{batch.filename}</td>
                <td className="px-6 py-4 text-xs text-slate-500">{new Date(batch.created_at).toLocaleString()}</td>
                <td className="px-6 py-4 text-center text-xs font-bold text-primary">{batch.total_processed}</td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => window.open(getBatchDownloadUrl(batch.id), '_blank')}
                    className="p-2 hover:bg-primary-fixed rounded-md text-primary transition-colors"
                    title="Download CSV"
                  >
                    <span className="material-symbols-outlined text-sm" data-icon="download">download</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
