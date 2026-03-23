from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler


FEATURE_COLUMNS = ['Close', 'Volume', 'returns', 'ma_5', 'ma_20', 'volatility_10', 'momentum_5']


@dataclass
class PreparedData:
    frame: pd.DataFrame
    scaled: np.ndarray
    scaler: MinMaxScaler


def engineer_features(frame: pd.DataFrame) -> pd.DataFrame:
    dataset = frame.copy()
    dataset['returns'] = dataset['Close'].pct_change().fillna(0.0)
    dataset['ma_5'] = dataset['Close'].rolling(5).mean().bfill()
    dataset['ma_20'] = dataset['Close'].rolling(20).mean().bfill()
    dataset['volatility_10'] = dataset['returns'].rolling(10).std().fillna(0.0)
    dataset['momentum_5'] = dataset['Close'].pct_change(periods=5).fillna(0.0)
    return dataset.dropna().copy()


def prepare_frame(frame: pd.DataFrame) -> PreparedData:
    featured = engineer_features(frame)
    scaler = MinMaxScaler()
    scaled = scaler.fit_transform(featured[FEATURE_COLUMNS])
    return PreparedData(frame=featured, scaled=scaled, scaler=scaler)


def create_sequences(data: np.ndarray, window_size: int = 20) -> tuple[np.ndarray, np.ndarray]:
    sequences: list[np.ndarray] = []
    labels: list[float] = []

    for index in range(window_size, len(data)):
        sequences.append(data[index - window_size:index])
        labels.append(data[index, 0])

    if not sequences:
        return np.empty((0, window_size, data.shape[1])), np.empty((0,))

    return np.array(sequences), np.array(labels)