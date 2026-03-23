from __future__ import annotations

from datetime import timedelta

import numpy as np
import pandas as pd

from app.core.cache import cache
from app.core.config import get_settings
from app.ml.features import FEATURE_COLUMNS, create_sequences, prepare_frame
from app.ml.model_manager import ModelManager
from app.schemas.prediction import ForecastPoint, PredictionResponse, PricePoint


class PredictionService:
    def __init__(self) -> None:
        settings = get_settings()
        self.settings = settings
        self.model_manager = ModelManager(settings.model_path_resolved, settings.scaler_path_resolved)

    async def predict(self, ticker: str, raw_frame: pd.DataFrame) -> PredictionResponse:
        cache_key = f'prediction:{ticker}'
        cached = cache.get(cache_key)
        if cached is not None:
            return cached

        frame = raw_frame.copy()
        prepared = prepare_frame(frame)
        sequences, labels = create_sequences(prepared.scaled)

        model = self.model_manager.load_model((20, len(FEATURE_COLUMNS)))
        if model is not None and len(sequences) > 5:
            x_train = sequences[:-1]
            y_train = labels[:-1]
            self.model_manager.fine_tune(x_train, y_train, epochs=2)
            normalized_prediction = self.model_manager.predict(sequences[-1:])
        else:
            normalized_prediction = None

        latest_close = float(prepared.frame['Close'].iloc[-1])
        baseline_projection = self._baseline_projection(prepared.frame)
        predicted_close = (
            self.model_manager.inverse_close(prepared.scaler, normalized_prediction, len(FEATURE_COLUMNS))
            if normalized_prediction is not None
            else baseline_projection
        )

        projected_return = (predicted_close - latest_close) / latest_close if latest_close else 0.0
        confidence = self._confidence(prepared.frame, predicted_close)
        trend = 'Bullish' if predicted_close >= latest_close else 'Bearish'
        data_source = raw_frame.attrs.get('provider', 'unknown')

        history = [
            PricePoint(date=row['date'].strftime('%Y-%m-%d'), close=round(float(row['Close']), 2))
            for _, row in prepared.frame.tail(60).iterrows()
        ]
        prediction_series = self._future_series(prepared.frame, predicted_close)
        indicators = {
            'ma_5': round(float(prepared.frame['ma_5'].iloc[-1]), 2),
            'ma_20': round(float(prepared.frame['ma_20'].iloc[-1]), 2),
            'volatility_10': round(float(prepared.frame['volatility_10'].iloc[-1]), 4),
            'momentum_5': round(float(prepared.frame['momentum_5'].iloc[-1]), 4),
        }

        response = PredictionResponse(
            ticker=ticker.upper(),
            current_price=round(latest_close, 2),
            predicted_price=round(predicted_close, 2),
            trend=trend,
            confidence=round(confidence, 2),
            projected_return=round(projected_return, 4),
            history=history,
            prediction_series=prediction_series,
            indicators=indicators,
            data_source=data_source,
        )
        cache.set(cache_key, response, self.settings.cache_ttl_seconds)
        return response

    def _baseline_projection(self, frame: pd.DataFrame) -> float:
        recent_returns = frame['returns'].tail(10)
        drift = float(recent_returns.mean())
        volatility_penalty = float(frame['volatility_10'].iloc[-1]) * 0.35
        adjusted_move = drift - np.sign(drift) * volatility_penalty * 0.15
        return float(frame['Close'].iloc[-1]) * (1 + adjusted_move)

    def _confidence(self, frame: pd.DataFrame, predicted_close: float) -> float:
        latest_close = float(frame['Close'].iloc[-1])
        volatility = float(frame['volatility_10'].iloc[-1])
        projected_move = abs(predicted_close - latest_close) / latest_close if latest_close else 0.0
        confidence = 0.82 - min(volatility * 6, 0.26) - min(projected_move * 1.8, 0.18)
        return max(0.52, min(0.92, confidence))

    def _future_series(self, frame: pd.DataFrame, target_close: float) -> list[ForecastPoint]:
        latest_date = frame['date'].iloc[-1]
        latest_close = float(frame['Close'].iloc[-1])
        steps = 7
        values = np.linspace(latest_close, target_close, steps + 1)[1:]
        return [
            ForecastPoint(date=(latest_date + timedelta(days=index + 1)).strftime('%Y-%m-%d'), value=round(float(value), 2))
            for index, value in enumerate(values)
        ]