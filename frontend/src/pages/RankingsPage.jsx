import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import Navbar from '../components/Navbar';
import LoadingState from '../components/LoadingState';
import { fetchTopCompanies } from '../api/market';

function RankingsPage() {
  const [companies, setCompanies] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchTopCompanies();
        setCompanies(data.companies);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toUpperCase();
    if (!normalized) {
      return companies;
    }
    return companies.filter((company) => company.symbol.includes(normalized) || company.name.toUpperCase().includes(normalized));
  }, [companies, query]);

  return (
    <AppShell>
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:px-8">
        <section className="glass-panel rounded-[2rem] border border-white/12 p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-sm uppercase tracking-[0.28em] text-accent">Composite Ranking Engine</div>
              <h1 className="mt-3 font-display text-4xl font-bold text-white">Rank by market structure plus sentiment signal.</h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
                Composite scores now blend stock behavior and sentiment instead of ranking purely on price movement. That makes the leaderboard more useful for idea generation.
              </p>
            </div>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter by ticker"
              className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </section>

        {loading ? <LoadingState label="Loading rankings..." /> : null}

        {!loading ? (
          <section className="glass-panel overflow-hidden rounded-[2rem] border border-white/12">
            <div className="grid grid-cols-[0.6fr_1.2fr_0.9fr_0.9fr_0.9fr_0.9fr_0.9fr] gap-4 border-b border-white/10 px-6 py-4 text-xs uppercase tracking-[0.24em] text-muted">
              <div>Rank</div>
              <div>Company</div>
              <div>Price</div>
              <div>Change</div>
              <div>Stock</div>
              <div>Sentiment</div>
              <div>Composite</div>
            </div>
            <div className="divide-y divide-white/6">
              {filtered.map((company, index) => (
                <button
                  key={company.symbol}
                  type="button"
                  onClick={() => navigate(`/dashboard?ticker=${company.symbol}`)}
                  className="grid w-full grid-cols-[0.6fr_1.2fr_0.9fr_0.9fr_0.9fr_0.9fr_0.9fr] gap-4 px-6 py-4 text-left transition hover:bg-white/5"
                >
                  <div className="text-sm text-muted">#{index + 1}</div>
                  <div>
                    <div className="font-semibold text-white">{company.symbol}</div>
                    <div className="text-sm text-slate-400">{company.name}</div>
                  </div>
                  <div className="text-white">${company.price.toFixed(2)}</div>
                  <div className={company.change_percent >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                    {company.change_percent >= 0 ? '+' : ''}
                    {company.change_percent.toFixed(2)}%
                  </div>
                  <div className="text-sky-300">{company.stock_score?.toFixed?.(2) ?? company.stock_score}</div>
                  <div className={company.sentiment_score >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                    {company.sentiment_score >= 0 ? '+' : ''}
                    {company.sentiment_score?.toFixed?.(2) ?? company.sentiment_score}
                  </div>
                  <div className="text-accent">{company.rank_score?.toFixed?.(2) ?? company.rank_score}</div>
                </button>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </AppShell>
  );
}

export default RankingsPage;