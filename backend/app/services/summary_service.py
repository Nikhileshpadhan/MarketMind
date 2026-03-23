from __future__ import annotations

import json

import httpx

from app.core.config import get_settings
from app.schemas.summary import SummaryRequest, SummaryResponse


class SummaryService:
    def __init__(self) -> None:
        self.settings = get_settings()

    async def generate(self, payload: SummaryRequest) -> SummaryResponse:
        if not self.settings.groq_api_key:
            return self._fallback(payload)

        prompt = self._build_prompt(payload)
        headers = {
            'Authorization': f'Bearer {self.settings.groq_api_key}',
            'Content-Type': 'application/json',
        }
        body = {
            'model': self.settings.groq_model,
            'messages': [
                {'role': 'system', 'content': 'You are a buy-side market analyst. Return JSON only.'},
                {'role': 'user', 'content': prompt},
            ],
            'temperature': 0.3,
            'response_format': {'type': 'json_object'},
        }

        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post('https://api.groq.com/openai/v1/chat/completions', headers=headers, json=body)
                response.raise_for_status()
            content = response.json()['choices'][0]['message']['content']
            parsed = json.loads(content)
            return SummaryResponse(**parsed)
        except Exception:
            return self._fallback(payload)

    def _build_prompt(self, payload: SummaryRequest) -> str:
        return (
            'Given the stock forecast payload below, produce a concise JSON object with keys '
            'summary, insights, recommendation, rationale. insights must be an array of exactly 3 strings. '
            f'Payload: {payload.model_dump_json()}'
        )

    def _fallback(self, payload: SummaryRequest) -> SummaryResponse:
        bullish = payload.trend.lower() == 'bullish'
        recommendation = 'Buy' if bullish and payload.confidence >= 0.75 else 'Hold' if payload.confidence >= 0.65 else 'Sell'
        direction_text = 'upside continuation' if bullish else 'downside pressure'
        return SummaryResponse(
            summary=(
                f'{payload.ticker} is showing {direction_text} with a projected move of '
                f'{payload.projected_return * 100:.2f}% and model confidence near {payload.confidence * 100:.0f}%.'
            ),
            insights=[
                f'Forecast points to a next-session target near {payload.predicted_price:.2f}.',
                f'Trend classification is {payload.trend.lower()}, based on the combined signal engine.',
                'Use this forecast alongside event risk, liquidity conditions, and broader market regime.',
            ],
            recommendation=recommendation,
            rationale='Higher confidence forecasts support action, but disciplined sizing remains important in volatile conditions.',
        )