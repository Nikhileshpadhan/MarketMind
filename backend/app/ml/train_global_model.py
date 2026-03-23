from __future__ import annotations

from pathlib import Path

import numpy as np

try:
    from tensorflow import keras
except Exception:  # pragma: no cover
    keras = None

from app.ml.features import FEATURE_COLUMNS, create_sequences, prepare_frame
from app.services.market_data import TOP_COMPANY_SYMBOLS, MarketDataService


async def build_training_corpus(limit: int = 20):
    market_data = MarketDataService()
    xs: list[np.ndarray] = []
    ys: list[np.ndarray] = []

    for symbol in TOP_COMPANY_SYMBOLS[:limit]:
        try:
            history = await market_data.get_history(symbol, period='2y')
            prepared = prepare_frame(history.rename(columns=str.title))
            x_train, y_train = create_sequences(prepared.scaled)
            if len(x_train) > 0:
                xs.append(x_train)
                ys.append(y_train)
        except Exception:
            continue

    if not xs:
        raise RuntimeError('No training sequences could be built from downloaded data.')

    return np.concatenate(xs), np.concatenate(ys)


async def train_and_save(model_path: str = 'app/ml/artifacts/global_lstm.keras') -> Path:
    if keras is None:
        raise RuntimeError('TensorFlow is required to train the global LSTM model.')

    x_train, y_train = await build_training_corpus()
    model = keras.Sequential(
        [
            keras.layers.Input(shape=(x_train.shape[1], x_train.shape[2])),
            keras.layers.LSTM(64, return_sequences=True),
            keras.layers.Dropout(0.2),
            keras.layers.LSTM(32),
            keras.layers.Dense(16, activation='relu'),
            keras.layers.Dense(1),
        ]
    )
    model.compile(optimizer='adam', loss='mse')
    model.fit(x_train, y_train, epochs=8, batch_size=32, verbose=1)

    output_path = Path(model_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    model.save(output_path)
    return output_path


if __name__ == '__main__':
    import asyncio

    saved_path = asyncio.run(train_and_save())
    print(f'Saved global model to {saved_path}')
    print(f'Feature set: {", ".join(FEATURE_COLUMNS)}')