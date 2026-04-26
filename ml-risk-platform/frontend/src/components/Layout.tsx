import React from 'react';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background font-body text-on-background min-h-screen">
      {/* Sidebar Navigation Shell */}
      <aside className="h-screen w-72 fixed left-0 top-0 bg-slate-100 dark:bg-slate-900 flex flex-col gap-2 p-4 z-40 tonal-depth-recession">
        <div className="px-4 py-8">
          <span className="text-xl font-black text-[#1a365d] dark:text-blue-500 tracking-tighter">THE SOVEREIGN LEDGER</span>
          <p className="text-[10px] uppercase tracking-[0.2em] font-bold mt-1 text-slate-500">Risk Management Unit</p>
        </div>
        
        <nav className="flex flex-col gap-1 mt-4">
          <a href="/" className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 text-[#1a365d] dark:text-white rounded-md shadow-sm font-bold scale-95 duration-200 group">
            <span className="material-symbols-outlined text-xl" data-icon="dashboard">dashboard</span>
            <span className="font-['Inter'] body-md font-medium tracking-wide uppercase">Portfolio Overview</span>
          </a>
          <a href="/upload" className="flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all rounded-md duration-200">
            <span className="material-symbols-outlined text-xl" data-icon="upload_file">upload_file</span>
            <span className="font-['Inter'] body-md font-medium tracking-wide uppercase">Batch Upload</span>
          </a>
          <a href="/history" className="flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all rounded-md duration-200">
            <span className="material-symbols-outlined text-xl" data-icon="history">history</span>
            <span className="font-['Inter'] body-md font-medium tracking-wide uppercase">Batch History</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all rounded-md duration-200 opacity-50 cursor-not-allowed">
            <span className="material-symbols-outlined text-xl" data-icon="security">security</span>
            <span className="font-['Inter'] body-md font-medium tracking-wide uppercase">Health Metrics</span>
          </a>
        </nav>

        <div className="mt-auto p-4 bg-surface-container-low rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-white font-bold text-xs">SL</div>
            <div>
              <p className="text-xs font-bold text-primary">Institution Admin</p>
              <p className="text-[10px] text-on-surface-variant">SIDBI HQ - Mumbai</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <main className="ml-72 min-h-screen">
        {/* TopAppBar */}
        <header className="flex justify-between items-center w-full px-8 h-16 sticky top-0 z-50 bg-slate-50 dark:bg-slate-950 shadow-[0_16px_48px_0_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-4">
            <h1 className="font-['Inter'] tracking-tight headline-lg font-bold text-[#1a365d] dark:text-blue-400">Executive Dashboard</h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" data-icon="search">search</span>
              <input type="text" placeholder="Search portfolios..." className="pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-md text-sm focus:ring-2 focus:ring-primary-fixed-dim w-64 transition-all" />
            </div>
            <button className="w-10 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-200/50 dark:hover:bg-white/5 transition-all rounded-full">
              <span className="material-symbols-outlined" data-icon="notifications">notifications</span>
            </button>
            <button className="w-10 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-200/50 dark:hover:bg-white/5 transition-all rounded-full">
              <span className="material-symbols-outlined" data-icon="account_circle">account_circle</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        {children}
      </main>

      {/* Floating Action for Risk Alert (Contextual) */}
      <div className="fixed bottom-8 right-8 z-50 pointer-events-none">
        <button className="h-14 px-6 bg-error text-white rounded-full shadow-[0_16px_48px_0_rgba(186,26,26,0.3)] flex items-center gap-3 transition-transform">
          <span className="material-symbols-outlined" data-icon="warning" data-weight="fill" style={{fontVariationSettings: "'FILL' 1"}}>warning</span>
          <span className="text-xs font-black uppercase tracking-widest">System Active</span>
        </button>
      </div>
    </div>
  );
}
