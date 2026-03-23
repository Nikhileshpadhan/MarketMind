function TopCompaniesTicker({ companies = [], activeTicker, onSelect }) {
  return (
    <section id="leaders" className="glass-panel rounded-[2rem] border border-white/10 p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm text-muted">Market breadth</div>
          <h2 className="mt-2 font-display text-2xl font-bold text-white">Top companies</h2>
        </div>
        <div className="text-sm text-slate-400">Click any symbol to load the dashboard</div>
      </div>
      <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
        {companies.map((company, index) => {
          const active = company.symbol === activeTicker;
          const positive = company.change_percent >= 0;

          return (
            <button
              key={company.symbol}
              type="button"
              onClick={() => onSelect(company.symbol)}
              className={`min-w-[210px] rounded-[1.75rem] border p-4 text-left transition ${
                active
                  ? 'border-accent/40 bg-accent/10'
                  : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted">#{index + 1}</div>
                <div className={`rounded-full px-2.5 py-1 text-xs ${positive ? 'bg-emerald-400/10 text-emerald-300' : 'bg-rose-400/10 text-rose-300'}`}>
                  {positive ? '+' : ''}
                  {company.change_percent.toFixed(2)}%
                </div>
              </div>
              <div className="mt-4 text-lg font-bold text-white">{company.symbol}</div>
              <div className="mt-1 text-sm text-slate-300">{company.name}</div>
              <div className="mt-4 text-2xl font-semibold text-white">${company.price.toFixed(2)}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default TopCompaniesTicker;