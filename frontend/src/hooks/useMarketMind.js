import { useEffect, useRef, useState } from 'react';
import { defaultTopCompanies } from '../data/topCompanies';
import { fetchPrediction, fetchSummary, fetchTopCompanies } from '../api/market';

const mockPrediction = {
  ticker: 'AAPL',
  current_price: 180.12,
  predicted_price: 184.76,
  trend: 'Bullish',
  confidence: 0.78,
  projected_return: 0.0257,
  history: Array.from({ length: 45 }, (_, index) => ({
    date: `D-${44 - index}`,
    close: 168 + Math.sin(index / 5) * 4 + index * 0.28,
  })),
  prediction_series: Array.from({ length: 8 }, (_, index) => ({
    date: `F+${index + 1}`,
    value: 181 + index * 0.54,
  })),
};

const mockSummary = {
  summary:
    'AAPL is showing constructive momentum with improving short-term trend structure, supportive volume behavior, and a model outlook that points to a moderate upside continuation into the next session.',
  insights: [
    'Short-term moving averages remain stacked positively, indicating trend support.',
    'Forecast slope is positive, but the upside profile is measured rather than explosive.',
    'Confidence is supported by stable recent volatility and consistent directional candles.',
  ],
  recommendation: 'Hold / Accumulate',
  rationale: 'Momentum is favorable, but position sizing should respect macro and earnings-event risk.',
};

function buildMockCompanies() {
  return defaultTopCompanies.slice(0, 100).map((symbol, index) => ({
    symbol,
    name: symbol,
    price: 90 + index * 3.18,
    change_percent: (Math.sin(index / 3) + 1) * 2.4 - 2,
  }));
}

export function useMarketMind(initialTicker = 'AAPL') {
  const [ticker, setTicker] = useState(initialTicker);
  const [prediction, setPrediction] = useState(mockPrediction);
  const [summary, setSummary] = useState(mockSummary);
  const [companies, setCompanies] = useState(buildMockCompanies());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const hasBootstrappedRef = useRef(false);
  const activePredictionRef = useRef('');
  const companiesLoadedRef = useRef(false);

  const loadPrediction = async (nextTicker) => {
    const normalizedTicker = nextTicker.trim().toUpperCase();
    if (!normalizedTicker || activePredictionRef.current === normalizedTicker) {
      return;
    }

    activePredictionRef.current = normalizedTicker;
    setLoading(true);
    setError('');

    try {
      const predictionData = await fetchPrediction(normalizedTicker);
      setPrediction(predictionData);
      setTicker(predictionData.ticker);

      try {
        const summaryData = await fetchSummary({
          ticker: predictionData.ticker,
          current_price: predictionData.current_price,
          predicted_price: predictionData.predicted_price,
          trend: predictionData.trend,
          confidence: predictionData.confidence,
          projected_return: predictionData.projected_return,
        });
        setSummary(summaryData);
      } catch {
        setSummary(mockSummary);
      }
    } catch {
      setPrediction({ ...mockPrediction, ticker: normalizedTicker });
      setSummary(mockSummary);
      setError('Live market data is temporarily unavailable. Showing fallback prediction data.');
    } finally {
      activePredictionRef.current = '';
      setLoading(false);
    }
  };

  const loadCompanies = async () => {
    if (companiesLoadedRef.current) {
      return;
    }

    companiesLoadedRef.current = true;
    try {
      const data = await fetchTopCompanies();
      setCompanies(data.companies);
    } catch {
      setCompanies(buildMockCompanies());
    }
  };

  useEffect(() => {
    if (hasBootstrappedRef.current) {
      return;
    }

    hasBootstrappedRef.current = true;
    loadCompanies();
    loadPrediction(initialTicker);
  }, [initialTicker]);

  return {
    ticker,
    setTicker,
    prediction,
    summary,
    companies,
    loading,
    error,
    loadPrediction,
  };
}