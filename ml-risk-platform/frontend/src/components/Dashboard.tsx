import React, { useEffect, useState } from 'react';
import { fetchDashboardOverview } from '../api';
import { DashboardOverviewResponse } from '../types';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [data, setData] = useState<DashboardOverviewResponse | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardOverview().then(setData).catch(console.error);
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Summary Metric Cards (Bento Style) - Static for demo */}
      <section className="grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-4 bg-surface-container-lowest p-6 rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-error"></div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1">NPA Rate</p>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-extrabold tracking-tighter text-primary">2.4%</span>
            <span className="text-error font-bold text-xs mb-1 flex items-center">
              <span className="material-symbols-outlined text-sm" data-icon="trending_up">trending_up</span>
              +0.2%
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-2 font-medium">Critical Threshold: 3.5%</p>
        </div>

        <div className="col-span-12 md:col-span-4 bg-surface-container-lowest p-6 rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-on-tertiary-container"></div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1">Avg Probability of Default</p>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-extrabold tracking-tighter text-primary">4.8%</span>
            <span className="text-on-tertiary-container font-bold text-xs mb-1 flex items-center">
              <span className="material-symbols-outlined text-sm" data-icon="trending_flat">trending_flat</span>
              Stable
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-2 font-medium">Portfolio Mean PD Score</p>
        </div>

        <div className="col-span-12 md:col-span-4 bg-surface-container-lowest p-6 rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary-container"></div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Sanctioned</p>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-extrabold tracking-tighter text-primary">₹450Cr</span>
          </div>
          <p className="text-xs text-on-surface-variant mt-2 font-medium">Active Exposure Window</p>
        </div>
      </section>

      {/* Main Ledger View */}
      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-primary">Active MSME Loan Portfolio</h2>
            <p className="text-sm text-on-surface-variant mt-1">Live risk assessment of top institutional borrowers</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => window.open('http://localhost:8000/dashboard/export', '_blank')}
              className="px-4 py-2 bg-surface-container-low text-on-surface-variant text-xs font-bold uppercase tracking-wider rounded-md hover:bg-surface-container-high transition-colors"
            >
              Export Ledger
            </button>
            <button 
              onClick={() => navigate('/add-application')}
              className="px-4 py-2 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-md shadow-lg shadow-primary/20 hover:bg-primary-container transition-colors"
            >
              Add New Application
            </button>
          </div>
        </div>

        {/* High-Density Table Component */}
        <div className="bg-surface-container-lowest rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-highest">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Customer Identity</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Segment</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-center">PD Score</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-center">Risk Level</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {data ? data.loans.map((loan, idx) => {
                 const isHighRisk = (loan.pd || 0) > 0.05;
                 const bgRow = idx % 2 === 0 ? "hover:bg-surface-container-low/50" : "bg-surface-container-low/20 hover:bg-surface-container-low/50";
                 return (
                  <tr key={loan.loan_id} onClick={() => navigate(`/loan/${loan.loan_id}`)} className={`transition-colors group cursor-pointer ${bgRow}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center">
                          <span className="material-symbols-outlined text-slate-400 text-lg" data-icon="factory">factory</span>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-primary">{loan.customer_name}</p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-tighter">ID: {loan.loan_id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-secondary-container text-on-secondary-fixed-variant text-[10px] font-bold rounded uppercase tracking-tighter">
                        {loan.segment || "Pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-medium font-mono text-primary">{loan.pd ? loan.pd.toFixed(3) : "—"}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {!loan.pd ? (
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">UNSCORED</span>
                      ) : isHighRisk ? (
                        <div className="flex items-center justify-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-error"></div>
                          <span className="text-[11px] font-bold text-error uppercase tracking-tighter">High Risk</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span className="text-[11px] font-bold text-green-700 uppercase tracking-tighter">Low Risk</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 hover:bg-primary-fixed rounded-md transition-colors text-primary opacity-0 group-hover:opacity-100">
                        <span className="material-symbols-outlined" data-icon="chevron_right">chevron_right</span>
                      </button>
                    </td>
                  </tr>
                 );
              }) : (
                 <tr><td colSpan={5} className="px-6 py-4 text-center text-on-surface-variant font-bold text-sm">Loading database...</td></tr>
              )}
            </tbody>
          </table>
          <div className="p-4 bg-surface-container-low flex items-center justify-between">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
              Showing {data ? data.loans.length : 0} active accounts
            </p>
            <div className="flex gap-2">
              <button className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant/30 text-slate-400">
                <span className="material-symbols-outlined text-sm" data-icon="chevron_left">chevron_left</span>
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded bg-primary text-white text-xs font-bold">1</button>
              <button className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant/30 text-slate-400">
                <span className="material-symbols-outlined text-sm" data-icon="chevron_right">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Secondary Insight Grid - Static for demo */}
      <section className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Risk Distribution by Sector</h3>
          <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] h-64 flex flex-col justify-between">
            <div className="flex items-end gap-4 h-full pt-4">
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full bg-primary-container/20 rounded-t-sm h-[40%]"></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase">Textiles</span>
              </div>
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full bg-primary-container rounded-t-sm h-[85%]"></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase">IT Services</span>
              </div>
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full bg-primary-container/60 rounded-t-sm h-[65%]"></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase">Pharma</span>
              </div>
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full bg-primary-container/30 rounded-t-sm h-[25%]"></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase">Retail</span>
              </div>
              <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full bg-primary-container/80 rounded-t-sm h-[75%]"></div>
                <span className="text-[9px] font-bold text-slate-500 uppercase">Logistics</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">System Integrity</h3>
          <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0_16px_48px_0_rgba(0,0,0,0.02)] h-64 relative overflow-hidden flex flex-col">
            <div className="mb-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold uppercase text-slate-500">Model Accuracy</span>
                <span className="text-[10px] font-mono font-bold text-primary">98.2%</span>
              </div>
              <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-container w-[98%]"></div>
              </div>
            </div>
            <div className="mb-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold uppercase text-slate-500">Data Recency</span>
                <span className="text-[10px] font-mono font-bold text-primary">Live</span>
              </div>
              <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-full"></div>
              </div>
            </div>
            <div className="mt-auto p-3 bg-primary-fixed/30 rounded flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-lg" data-icon="info">info</span>
              <p className="text-[10px] leading-relaxed text-on-primary-fixed-variant">Last model recalculation completed at 04:00 AM IST. All risk vectors are current.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
