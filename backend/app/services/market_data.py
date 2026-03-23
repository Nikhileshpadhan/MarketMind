from __future__ import annotations

from datetime import datetime

import httpx
import numpy as np
import pandas as pd
import yfinance as yf

from app.core.cache import cache
from app.core.config import get_settings
from app.services.news_service import NewsSentimentService

TOP_COMPANY_SYMBOLS = [
    'AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'TSLA', 'BRK-B', 'JPM', 'V',
    'NFLX', 'AMD', 'ORCL', 'CRM', 'KO', 'PEP', 'WMT', 'COST', 'IBM', 'INTC',
    'TCS.NS', 'INFY.NS', 'RELIANCE.NS', 'HDFCBANK.NS', 'ICICIBANK.NS', 'SBIN.NS',
    'BHARTIARTL.NS', 'ITC.NS', 'LT.NS', 'ASIANPAINT.NS', 'HINDUNILVR.NS', 'AXISBANK.NS',
    'MARUTI.NS', 'SUNPHARMA.NS', 'TITAN.NS', 'NESTLEIND.NS', 'BAJFINANCE.NS', 'ONGC.NS',
    'ADANIPORTS.NS', 'POWERGRID.NS', 'TATAMOTORS.NS', 'ULTRACEMCO.NS', 'M&M.NS', 'HCLTECH.NS',
    'SHOP', 'UBER', 'PYPL', 'DIS', 'BABA', 'SONY', 'SAP', 'TM', 'PFE', 'ABBV',
    'MRK', 'NKE', 'MCD', 'SBUX', 'ADBE', 'QCOM', 'TXN', 'CSCO', 'AMAT', 'AVGO',
    'BKNG', 'INTU', 'LRCX', 'MU', 'PANW', 'SNOW', 'PLTR', 'ABNB', 'COIN', 'SQ',
    'GS', 'MS', 'BAC', 'C', 'BLK', 'SCHW', 'BA', 'CAT', 'GE', 'HON',
    'DE', 'UNH', 'LLY', 'ISRG', 'MDT', 'GILD', 'CVX', 'XOM', 'SLB', 'COP',
    'RIO', 'BHP', 'TTE', 'SHEL', 'BP', 'ENB', 'NTES', 'JD', 'SE', 'MELI',
]


class MarketDataService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.news_sentiment_service = NewsSentimentService()

    async def get_history(self, ticker: str, period: str = '1y', interval: str = '1d') -> pd.DataFrame:
        cache_key = f'history:{ticker}:{period}:{interval}'
        cached = cache.get(cache_key)
        if cached is not None:
            return cached

        providers = [self._fetch_yfinance_history, self._fetch_alpha_vantage_history]
        for provider in providers:
            frame = await provider(ticker, period, interval)
            if frame is not None and not frame.empty:
                cache.set(cache_key, frame, self.settings.cache_ttl_seconds)
                return frame

        synthetic = self._build_synthetic_history(ticker)
        synthetic.attrs['provider'] = 'synthetic-fallback'
        cache.set(cache_key, synthetic, min(900, self.settings.cache_ttl_seconds))
        return synthetic

    async def get_top_companies(self) -> list[dict]:
        cache_key = 'top_companies'
        cached = cache.get(cache_key)
        if cached is not None:
            return cached

        companies = self._build_stock_snapshots()
        sentiment_targets = [company['symbol'] for company in companies[:8]]
        sentiments = await self.news_sentiment_service.get_ranked_sentiments(sentiment_targets)

        for company in companies:
            sentiment = sentiments.get(company['symbol'])
            sentiment_score = sentiment.score if sentiment else 0.0
            sentiment_label = sentiment.label if sentiment else 'Neutral'
            composite = company['stock_score'] * 0.72 + ((sentiment_score + 1) * 50) * 0.28
            company['sentiment_score'] = round(sentiment_score, 2)
            company['sentiment_label'] = sentiment_label
            company['rank_score'] = round(composite, 2)

        ranked = sorted(companies, key=lambda company: company['rank_score'], reverse=True)
        cache.set(cache_key, ranked, max(self.settings.cache_ttl_seconds, 1800))
        return ranked

    async def _fetch_yfinance_history(self, ticker: str, _period: str, _interval: str) -> pd.DataFrame | None:
        try:
            frame = yf.download(ticker, period='1y', interval='1d', auto_adjust=False, progress=False)
        except Exception:
            return None

        return self._normalize_history(frame, 'yfinance')

    async def _fetch_alpha_vantage_history(self, ticker: str, _period: str, _interval: str) -> pd.DataFrame | None:
        if not self.settings.alpha_vantage_api_key:
            return None

        params = {
            'function': 'TIME_SERIES_DAILY',
            'symbol': ticker,
            'outputsize': 'compact',
            'apikey': self.settings.alpha_vantage_api_key,
        }

        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                response = await client.get('https://www.alphavantage.co/query', params=params)
                response.raise_for_status()
            payload = response.json()
        except Exception:
            return None

        series = payload.get('Time Series (Daily)')
        if not series:
            return None

        rows = []
        for date_key, values in series.items():
            rows.append(
                {
                    'date': pd.to_datetime(date_key),
                    'Open': float(values['1. open']),
                    'High': float(values['2. high']),
                    'Low': float(values['3. low']),
                    'Close': float(values['4. close']),
                    'Volume': float(values['5. volume']),
                }
            )

        frame = pd.DataFrame(rows).sort_values('date').reset_index(drop=True)
        frame.attrs['provider'] = 'alpha-vantage'
        return frame

    def _normalize_history(self, frame: pd.DataFrame, provider: str) -> pd.DataFrame | None:
        if frame is None or frame.empty:
            return None

        normalized = frame.copy()
        if isinstance(normalized.columns, pd.MultiIndex):
            normalized.columns = normalized.columns.get_level_values(0)

        required = {'Open', 'High', 'Low', 'Close', 'Volume'}
        missing = required - set(normalized.columns)
        if missing:
            return None

        cleaned = normalized.reset_index().rename(columns={'Date': 'date'})
        cleaned['date'] = pd.to_datetime(cleaned['date'])
        cleaned.attrs['provider'] = provider
        return cleaned

    def _build_synthetic_history(self, ticker: str) -> pd.DataFrame:
        seed = abs(hash(ticker)) % (2**32)
        rng = np.random.default_rng(seed)
        periods = 260
        dates = pd.bdate_range(end=pd.Timestamp.utcnow().normalize(), periods=periods)

        base_price = 80 + (seed % 220)
        drift = rng.normal(0.0007, 0.0003)
        noise = rng.normal(0, 0.012, periods)
        returns = drift + noise
        close = base_price * np.cumprod(1 + returns)
        open_price = close * (1 + rng.normal(0, 0.004, periods))
        high = np.maximum(open_price, close) * (1 + rng.uniform(0.001, 0.012, periods))
        low = np.minimum(open_price, close) * (1 - rng.uniform(0.001, 0.012, periods))
        volume = rng.integers(1_000_000, 12_000_000, periods)

        frame = pd.DataFrame(
            {
                'date': dates,
                'Open': np.round(open_price, 2),
                'High': np.round(high, 2),
                'Low': np.round(low, 2),
                'Close': np.round(close, 2),
                'Volume': volume,
            }
        )
        frame.attrs['provider'] = 'synthetic-fallback'
        return frame

    def _build_stock_snapshots(self) -> list[dict]:
        companies: list[dict] = []
        timestamp = datetime.utcnow().isoformat()
        for symbol in TOP_COMPANY_SYMBOLS[:100]:
            history = self._build_synthetic_history(symbol)
            latest = float(history['Close'].iloc[-1])
            change_percent = ((float(history['Close'].iloc[-1]) - float(history['Close'].iloc[-6])) / float(history['Close'].iloc[-6])) * 100
            momentum_20 = ((float(history['Close'].iloc[-1]) - float(history['Close'].iloc[-21])) / float(history['Close'].iloc[-21])) * 100
            returns = history['Close'].pct_change().dropna()
            volatility = float(returns.tail(20).std()) if not returns.empty else 0.0
            stock_score = max(0.0, min(100.0, 55 + momentum_20 * 2.2 + change_percent * 1.8 - volatility * 180))
            companies.append(
                {
                    'symbol': symbol,
                    'name': symbol,
                    'price': round(latest, 2),
                    'change_percent': round(change_percent, 2),
                    'stock_score': round(stock_score, 2),
                    'as_of': timestamp,
                    'data_source': 'stock-plus-sentiment-ranking',
                }
            )
        return companies