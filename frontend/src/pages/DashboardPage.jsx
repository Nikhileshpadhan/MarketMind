import { Suspense, lazy } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import Navbar from '../components/Navbar';
import SearchBar from '../components/SearchBar';
import OverviewCards from '../components/OverviewCards';
import AIInsightsPanel from '../components/AIInsightsPanel';
import LoadingState from '../components/LoadingState';
import { useMarketMind } from '../hooks/useMarketMind';

const PredictionChart = lazy(() => import('../components/PredictionChart'));

function DashboardPage() {
  const [searchParams] = useSearchParams();
  const initialTicker = searchParams.get('ticker') || 'AAPL';
  const { ticker, setTicker, prediction, summary, loading, error, loadPrediction } = useMarketMind(initialTicker);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!ticker.trim()) {
      return;
    }
    await loadPrediction(ticker.trim());
  };

  return (
    <AppShell>
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:px-8">
        <section className="glass-panel relative overflow-hidden rounded-[2rem] border border-white/12 p-8">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" />
          <div className="max-w-3xl">
            <div className="text-sm uppercase tracking-[0.28em] text-accent">Forecast Workspace</div>
            <h1 className="mt-3 font-display text-4xl font-bold text-white">Run one ticker, review one clean decision surface.</h1>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Search for a symbol and review only the output that matters: projected direction, confidence, price structure, and AI commentary.
            </p>
          </div>
        </section>

        <SearchBar ticker={ticker} onTickerChange={setTicker} onSubmit={handleSubmit} loading={loading} />

        {error ? (
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{error}</div>
        ) : null}

        {loading && !prediction ? <LoadingState /> : null}

        {prediction ? (
          <>
            <OverviewCards prediction={prediction} />
            <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
              <Suspense fallback={<LoadingState label="Rendering forecast chart..." />}>
                <PredictionChart history={prediction.history} predictionSeries={prediction.prediction_series} />
              </Suspense>
              <AIInsightsPanel summary={summary} />
            </div>
          </>
        ) : (
          <LoadingState />
        )}
      </main>
    </AppShell>
  );
}

export default DashboardPage;