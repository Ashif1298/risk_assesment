import React, { useState } from 'react';
import { createApplication } from '../api';
import { useNavigate } from 'react-router-dom';

export default function AddApplication() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: '',
    turnover: 5000000,
    vintage_months: 24,
    banking_surrogate_score: 750,
    sanction_amount: 1000000,
    outstanding_amount: 800000,
    secured_flag: true,
    collateral_value: 1200000,
    scheme: 'MSME Growth',
    sector: 'Manufacturing',
    constitution: 'Private Limited'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await createApplication(formData);
      navigate('/');
    } catch (err) {
      alert('Error creating application');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8 fade-in">
      <div>
        <h2 className="text-3xl font-black tracking-tight text-primary">New Application</h2>
        <p className="text-sm text-on-surface-variant mt-1">Manually onboard a new MSME borrower</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-surface-container-lowest p-8 rounded-xl shadow-xl space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div className="col-span-2">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Entity Identity</label>
            <input 
              type="text" 
              required
              className="w-full bg-surface-container-low border-none rounded-md px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none"
              placeholder="Full Registered Name"
              value={formData.customer_name}
              onChange={e => setFormData({...formData, customer_name: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Turnover (₹)</label>
            <input 
              type="number" 
              className="w-full bg-surface-container-low border-none rounded-md px-4 py-3 text-sm"
              value={formData.turnover}
              onChange={e => setFormData({...formData, turnover: Number(e.target.value)})}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Vintage (Months)</label>
            <input 
              type="number" 
              className="w-full bg-surface-container-low border-none rounded-md px-4 py-3 text-sm"
              value={formData.vintage_months}
              onChange={e => setFormData({...formData, vintage_months: Number(e.target.value)})}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Banking Score</label>
            <input 
              type="number" 
              className="w-full bg-surface-container-low border-none rounded-md px-4 py-3 text-sm"
              value={formData.banking_surrogate_score}
              onChange={e => setFormData({...formData, banking_surrogate_score: Number(e.target.value)})}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Sanctioned Amt</label>
            <input 
              type="number" 
              className="w-full bg-surface-container-low border-none rounded-md px-4 py-3 text-sm"
              value={formData.sanction_amount}
              onChange={e => setFormData({...formData, sanction_amount: Number(e.target.value)})}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-surface-container-high flex justify-end gap-4">
          <button 
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-500"
          >
            Cancel
          </button>
          <button 
            type="submit"
            disabled={isLoading}
            className="px-8 py-2.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-md shadow-lg shadow-primary/20 hover:bg-primary-container"
          >
            {isLoading ? 'Processing...' : 'Submit Application'}
          </button>
        </div>
      </form>
    </div>
  );
}
