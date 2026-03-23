from __future__ import annotations

import asyncio
import re
from functools import lru_cache

import httpx

from app.core.cache import cache
from app.core.config import get_settings
from app.schemas.sentiment import SentimentArticle, SentimentResponse

try:
    from transformers import pipeline
except Exception:  # pragma: no cover - optional runtime dependency
    pipeline = None

POSITIVE_WORDS = {
    'beat', 'beats', 'surge', 'surges', 'gain', 'gains', 'upside', 'bullish', 'growth', 'profit', 'profits', 'strong',
    'upgrade', 'upgrades', 'record', 'momentum', 'optimistic', 'buyback', 'expansion', 'outperform',
}
NEGATIVE_WORDS = {
    'miss', 'misses', 'drop', 'drops', 'downside', 'bearish', 'decline', 'loss', 'losses', 'weak', 'downgrade',
    'downgrades', 'lawsuit', 'probe', 'cut', 'cuts', 'warning', 'slowdown', 'selloff', 'underperform',
}


class SentimentScoringService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self._pipeline = None
        self._pipeline_failed = False

    @property
    def scoring_model_name(self) -> str:
        return self.settings.sentiment_model_name if self._pipeline else 'heuristic-fallback'

    def score(self, text: str) -> float:
        if not text.strip():
            return 0.0

        model_score = self._score_with_model(text)
        if model_score is not None:
            return model_score
        return self._score_with_heuristic(text)

    def _score_with_model(self, text: str) -> float | None:
        classifier = self._get_pipeline()
        if classifier is None:
            return None

        try:
            result = classifier(text[:512])[0]
        except Exception:
            self._pipeline_failed = True
            return None

        label = str(result.get('label', '')).upper()
        confidence = float(result.get('score', 0.0))
        polarity = 1.0 if 'POSITIVE' in label else -1.0 if 'NEGATIVE' in label else 0.0
        return round(polarity * confidence, 2)

    def _get_pipeline(self):
        if self._pipeline_failed or pipeline is None:
            return None
        if self._pipeline is not None:
            return self._pipeline
        try:
            self._pipeline = pipeline('sentiment-analysis', model=self.settings.sentiment_model_name)
        except Exception:
            self._pipeline_failed = True
            return None
        return self._pipeline

    def _score_with_heuristic(self, text: str) -> float:
        tokens = re.findall(r'[a-zA-Z]+', text.lower())
        if not tokens:
            return 0.0
        positive_hits = sum(1 for token in tokens if token in POSITIVE_WORDS)
        negative_hits = sum(1 for token in tokens if token in NEGATIVE_WORDS)
        return round(max(-1.0, min(1.0, (positive_hits - negative_hits) / max(len(tokens) / 6, 1))), 2)


@lru_cache
def get_sentiment_scorer() -> SentimentScoringService:
    return SentimentScoringService()


class NewsSentimentService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.scorer = get_sentiment_scorer()

    async def get_sentiment(self, ticker: str, use_remote: bool = True) -> SentimentResponse:
        cache_key = f'sentiment:{ticker.upper()}'
        cached = cache.get(cache_key)
        if cached is not None:
            return cached

        if not self.settings.news_api_key or not use_remote:
            response = self._fallback_response(ticker, [], 'newsapi-unconfigured' if not self.settings.news_api_key else 'cache-only')
            cache.set(cache_key, response, 600)
            return response

        params = {
            'q': f'"{ticker}" AND (stock OR shares OR earnings OR market)',
            'language': 'en',
            'sortBy': 'publishedAt',
            'pageSize': 8,
        }
        headers = {'X-Api-Key': self.settings.news_api_key}

        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                response = await client.get('https://newsapi.org/v2/everything', params=params, headers=headers)
                response.raise_for_status()
            payload = response.json()
            articles = payload.get('articles', [])
            sentiment = self._build_response(ticker, articles, 'newsapi')
        except Exception:
            sentiment = self._fallback_response(ticker, [], 'newsapi-fallback')

        cache.set(cache_key, sentiment, 900)
        return sentiment

    async def get_ranked_sentiments(self, tickers: list[str]) -> dict[str, SentimentResponse]:
        tasks = [self.get_sentiment(ticker) for ticker in tickers]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        sentiments: dict[str, SentimentResponse] = {}
        for ticker, result in zip(tickers, results, strict=False):
            if isinstance(result, SentimentResponse):
                sentiments[ticker] = result
            else:
                sentiments[ticker] = self._fallback_response(ticker, [], 'newsapi-fallback')
        return sentiments

    def _build_response(self, ticker: str, articles: list[dict], data_source: str) -> SentimentResponse:
        normalized_articles = []

        for article in articles:
            title = article.get('title') or 'Untitled article'
            description = article.get('description') or ''
            text = f'{title} {description}'
            score = self.scorer.score(text)
            normalized_articles.append(
                SentimentArticle(
                    title=title,
                    source=(article.get('source') or {}).get('name', 'Unknown source'),
                    url=article.get('url') or '#',
                    published_at=article.get('publishedAt') or '',
                    description=description,
                    sentiment_score=score,
                )
            )

        return self._finalize_response(ticker, normalized_articles, data_source)

    def _fallback_response(self, ticker: str, articles: list[SentimentArticle], data_source: str) -> SentimentResponse:
        return self._finalize_response(ticker, articles, data_source)

    def _finalize_response(self, ticker: str, articles: list[SentimentArticle], data_source: str) -> SentimentResponse:
        score = round(sum(article.sentiment_score for article in articles) / len(articles), 2) if articles else 0.0
        label = 'Bullish' if score > 0.22 else 'Bearish' if score < -0.22 else 'Neutral'
        summary = (
            f'News flow for {ticker.upper()} is {label.lower()} with an aggregate sentiment score of {score:.2f}. '
            f'{len(articles)} recent articles were processed from {data_source}.'
            if articles
            else f'Live news sentiment for {ticker.upper()} is temporarily unavailable, so the signal is neutral until new articles are fetched.'
        )
        return SentimentResponse(
            ticker=ticker.upper(),
            label=label,
            score=score,
            summary=summary,
            article_count=len(articles),
            data_source=data_source,
            scoring_model=self.scorer.scoring_model_name,
            articles=articles,
        )