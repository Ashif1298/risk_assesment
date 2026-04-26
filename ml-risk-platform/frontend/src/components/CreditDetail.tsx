import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { scoreCredit, checkFraud } from '../api';
import { CreditScoreResponse, FraudCheckResponse } from '../types';

export default function CreditDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [creditResult, setCreditResult] = useState<CreditScoreResponse | null>(null);
  const [fraudResult, setFraudResult] = useState<FraudCheckResponse | null>(null);
  const [loadingCode, setLoadingCode] = useState<'credit' | 'fraud' | null>(null);

  const handleScoreCredit = async () => {
    if (!id) return;
    setLoadingCode('credit');
    try {
      const res = await scoreCredit(Number(id));
      setCreditResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingCode(null);
    }
  };

  const handleFraudCheck = async () => {
    if (!id) return;
    setLoadingCode('fraud');
    try {
      const res = await checkFraud(Number(id));
      setFraudResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingCode(null);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 fade-in">
      {/* Header Area */}
      <div className="flex items-center gap-4 mb-6 cursor-pointer text-slate-500 hover:text-primary transition-colors w-fit" onClick={() => navigate(-1)}>
         <span className="material-symbols-outlined" data-icon="arrow_back">arrow_back</span>
         <span className="text-xs font-bold uppercase tracking-widest">Back to Portfolio</span>
      </div>

      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-3xl font-black tracking-tight text-primary">Loan Evaluation: {id}</h2>
           <p className="text-sm text-on-surface-variant mt-1">Detailed risk decomposition and scoring tools</p>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={handleScoreCredit} 
             disabled={loadingCode === 'credit'}
             className="px-6 py-3 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-md shadow-lg shadow-primary/20 hover:bg-primary-container transition-colors disabled:opacity-50"
           >
             {loadingCode === 'credit' ? 'Evaluating...' : 'Re-score Credit'}
           </button>
           <button 
             onClick={handleFraudCheck} 
             disabled={loadingCode === 'fraud'}
             className="px-6 py-3 bg-surface-container-highest text-on-surface-variant text-xs font-bold uppercase tracking-wider rounded-md hover:bg-slate-300 transition-colors disabled:opacity-50"
           >
             {loadingCode === 'fraud' ? 'Scanning...' : 'Run Fraud Check'}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Credit Results */}
        {creditResult && (
          <div className="bg-surface-container-lowest p-8 rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] border-l-4 border-l-primary-fixed-dim">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Credit Default Assessment</h3>
            
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">PD Score</p>
                <p className="text-3xl font-mono font-bold text-primary">{(creditResult.pd * 100).toFixed(2)}%</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Risk Level</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className={`w-3 h-3 rounded-full ${creditResult.pd > 0.05 ? 'bg-error' : 'bg-green-500'}`}></div>
                  <span className={`text-sm font-bold uppercase tracking-tighter ${creditResult.pd > 0.05 ? 'text-error' : 'text-green-700'}`}>
                    {creditResult.pd > 0.05 ? 'High Risk' : 'Low Risk'}
                  </span>
                </div>
              </div>
              <div>
                 <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Expected Loss</p>
                 <p className="text-xl font-bold text-primary">₹{creditResult.expected_loss.toLocaleString()}</p>
              </div>
              <div>
                 <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">LGD</p>
                 <p className="text-xl font-bold text-primary">{(creditResult.lgd * 100).toFixed(1)}%</p>
              </div>
            </div>

            <h4 className="text-xs font-bold text-slate-600 mb-4 tracking-wider uppercase">Key Risk Drivers (SHAP Explainer)</h4>
            <div className="space-y-4">
              {creditResult.top_reasons.map((item, idx) => {
                const width = Math.min(Math.abs(item.impact) * 400, 100);
                const isPositive = item.direction === "bad";
                return (
                  <div key={idx} className="flex flex-col gap-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-500">
                      <span>{item.feature}</span>
                      <span className={isPositive ? 'text-error' : 'text-green-600'}>
                        {isPositive ? '+' : '-'}{Math.abs(item.impact).toFixed(3)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-sm h-3 overflow-hidden">
                      <div 
                        className={`h-full rounded-sm ${isPositive ? 'bg-error' : 'bg-green-500'}`} 
                        style={{ width: `${width}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Fraud Results */}
        {fraudResult && (
          <div className="bg-surface-container-lowest p-8 rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] border-l-4 border-l-tertiary-fixed-dim relative overflow-hidden">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Anomaly & Fraud Scan</h3>
            
            <div className="mb-6">
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Anomaly Score</p>
              <div className="flex items-end gap-3 mt-1">
                 <p className="text-3xl font-mono font-bold text-primary">{fraudResult.anomaly_score.toFixed(3)}</p>
                 <p className="text-xs font-bold text-primary font-mono mb-1">/ 1.000</p>
              </div>
            </div>

            <div className="p-4 rounded-md bg-surface-container-low mb-6">
               <div className="flex items-center gap-3">
                 <span className={`material-symbols-outlined text-xl ${fraudResult.is_anomaly ? 'text-error' : 'text-green-600'}`} data-icon="policy">policy</span>
                 <div>
                   <p className="text-[10px] uppercase font-bold text-slate-500 mb-0.5 tracking-widest">Network Decision</p>
                   {fraudResult.is_anomaly ? (
                     <span className="text-sm font-bold text-error uppercase tracking-wider">Anomalous Activity Detected</span>
                   ) : (
                     <span className="text-sm font-bold text-green-700 uppercase tracking-wider">Normal Operating Baseline</span>
                   )}
                 </div>
               </div>
            </div>

            <h4 className="text-xs font-bold text-slate-600 mb-4 tracking-wider uppercase">Extracted Risk Factors</h4>
            <div className="space-y-4">
              {fraudResult.top_reasons.map((item, idx) => {
                const width = Math.min(Math.abs(item.impact) * 300, 100);
                return (
                  <div key={idx} className="flex flex-col gap-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-500">
                      <span>{item.feature}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-sm h-3 overflow-hidden">
                      <div 
                        className="h-full bg-tertiary-fixed-dim rounded-sm" 
                        style={{ width: `${width}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
