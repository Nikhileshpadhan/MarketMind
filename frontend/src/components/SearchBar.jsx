import { Search } from 'lucide-react';

function SearchBar({ ticker, onTickerChange, onSubmit, loading }) {
  return (
    <form onSubmit={onSubmit} className="glass-panel flex flex-col gap-4 rounded-[2rem] border border-white/10 p-4 md:flex-row md:items-center">
      <div className="flex flex-1 items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
        <Search className="h-5 w-5 text-muted" />
        <input
          value={ticker}
          onChange={(event) => onTickerChange(event.target.value.toUpperCase())}
          placeholder="Search ticker (AAPL, NVDA, INFY.NS)"
          className="w-full border-none bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-2xl bg-accent px-5 py-3 font-semibold text-slate-950 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? 'Analyzing...' : 'Run Forecast'}
      </button>
    </form>
  );
}

export default SearchBar;