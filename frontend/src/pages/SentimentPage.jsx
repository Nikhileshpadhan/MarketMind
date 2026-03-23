import { useEffect, useState } from 'react';
import AppShell from '../layouts/AppShell';
import Navbar from '../components/Navbar';
import LoadingState from '../components/LoadingState';
import { fetchSentiment } from '../api/market';

const fallbackSentiment = {
  ticker: 'AAPL',
  label: 'Neutral',
  score: 0,
  summary: 'Live sentiment is unavailable right now.',
  article_count: 0,
  data_source: 'fallback',
  scoring_model: 'heuristic-fallback',
  articles: [],
};

function SentimentPage() {
  const [ticker, setTicker] = useState('AAPL');
  const [sentiment, setSentiment] = useState(fallbackSentiment);
  const [loading, setLoading] = useState(true);

  const loadSentiment = async (nextTicker) => {
    setLoading(true);
    try {
      const data = await fetchSentiment(nextTicker);
      setSentiment(data);
      setTicker(data.ticker);
    } catch {
      setSentiment({ ...fallbackSentiment, ticker: nextTicker.toUpperCase() });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSentiment('AAPL');
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!ticker.trim()) {
      return;
    }
    await loadSentiment(ticker.trim());
  };

  return (
    <AppShell>
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:px-8">
        <section className="glass-panel rounded-[2rem] border border-white/12 p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-sm uppercase tracking-[0.28em] text-accent">News Sentiment</div>
              <h1 className="mt-3 font-display text-4xl font-bold text-white">Track how the narrative around a ticker is shifting.</h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
                This page pulls recent headlines through NewsAPI and scores them with a model-backed sentiment layer when available.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex gap-3">
              <input
                value={ticker}
                onChange={(event) => setTicker(event.target.value.toUpperCase())}
                placeholder="AAPL"
                className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              />
              <button type="submit" className="rounded-2xl bg-accent px-5 py-3 font-semibold text-slate-950">
                Analyze
              </button>
            </form>
          </div>
        </section>

        {loading ? <LoadingState label="Analyzing news sentiment..." /> : null}

        {!loading ? (
          <>
            <section className="grid gap-4 xl:grid-cols-[1.1fr_0.75fr_0.75fr_0.9fr]">
              <div className="glass-panel rounded-[2rem] border border-white/12 p-6">
                <div className="text-sm text-muted">Summary</div>
                <div className="mt-2 font-display text-3xl font-bold text-white">{sentiment.ticker}</div>
                <p className="mt-4 text-sm leading-7 text-slate-300">{sentiment.summary}</p>
              </div>
              <div className="glass-panel rounded-[2rem] border border-white/12 p-6">
                <div className="text-sm text-muted">Sentiment label</div>
                <div className="mt-4 text-3xl font-bold text-white">{sentiment.label}</div>
              </div>
              <div className="glass-panel rounded-[2rem] border border-white/12 p-6">
                <div className="text-sm text-muted">Article count</div>
                <div className="mt-4 text-3xl font-bold text-white">{sentiment.article_count}</div>
                <div className="mt-2 text-sm text-accent">Score {sentiment.score}</div>
              </div>
              <div className="glass-panel rounded-[2rem] border border-white/12 p-6">
                <div className="text-sm text-muted">Scoring model</div>
                <div className="mt-4 text-lg font-semibold text-white">{sentiment.scoring_model}</div>
                <div className="mt-2 text-sm text-slate-400">Data source: {sentiment.data_source}</div>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {sentiment.articles.map((article) => (
                <a
                  key={`${article.url}-${article.published_at}`}
                  href={article.url}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-panel rounded-[2rem] border border-white/12 p-5 transition hover:border-accent/30 hover:bg-white/10"
                >
                  <div className="text-xs uppercase tracking-[0.24em] text-muted">{article.source}</div>
                  <div className="mt-3 text-lg font-semibold text-white">{article.title}</div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{article.description}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-slate-400">{article.published_at}</span>
                    <span className={article.sentiment_score >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                      {article.sentiment_score >= 0 ? '+' : ''}
                      {article.sentiment_score}
                    </span>
                  </div>
                </a>
              ))}
            </section>
          </>
        ) : null}
      </main>
    </AppShell>
  );
}

export default SentimentPage;