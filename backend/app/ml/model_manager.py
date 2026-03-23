from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
from sklearn.preprocessing import MinMaxScaler

try:
    from tensorflow import keras
except Exception:  # pragma: no cover - optional runtime dependency
    keras = None


class ModelManager:
    def __init__(self, model_path: Path, scaler_path: Path) -> None:
        self.model_path = model_path
        self.scaler_path = scaler_path
        self._model: Any | None = None
        self._scaler: MinMaxScaler | None = None

    def load_model(self, input_shape: tuple[int, int]):
        if keras is None:
            return None

        if self._model is not None:
            return self._model

        if self.model_path.exists():
            self._model = keras.models.load_model(self.model_path)
            return self._model

        model = keras.Sequential(
            [
                keras.layers.Input(shape=input_shape),
                keras.layers.LSTM(48, return_sequences=True),
                keras.layers.Dropout(0.15),
                keras.layers.LSTM(24),
                keras.layers.Dense(16, activation='relu'),
                keras.layers.Dense(1),
            ]
        )
        model.compile(optimizer='adam', loss='mse')
        self._model = model
        return self._model

    def fine_tune(self, x_train: np.ndarray, y_train: np.ndarray, epochs: int = 3) -> None:
        if keras is None or self._model is None or len(x_train) == 0:
            return
        self._model.fit(x_train, y_train, epochs=epochs, batch_size=min(32, len(x_train)), verbose=0)

    def predict(self, sequence: np.ndarray) -> float | None:
        if keras is None or self._model is None:
            return None
        prediction = self._model.predict(sequence, verbose=0)
        return float(prediction[0][0])

    @staticmethod
    def inverse_close(scaler: MinMaxScaler, normalized_close: float, feature_count: int) -> float:
        vector = np.zeros((1, feature_count))
        vector[0, 0] = normalized_close
        inverse = scaler.inverse_transform(vector)
        return float(inverse[0, 0])