from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = 'MarketMind API'
    app_env: str = 'development'
    groq_api_key: str = ''
    groq_model: str = 'llama-3.3-70b-versatile'
    news_api_key: str = ''
    alpha_vantage_api_key: str = ''
    finnhub_api_key: str = ''
    sentiment_model_name: str = 'distilbert-base-uncased-finetuned-sst-2-english'
    frontend_origin: str = 'http://localhost:5173'
    model_path: str = 'app/ml/artifacts/global_lstm.keras'
    scaler_path: str = 'app/ml/artifacts/global_scaler.pkl'
    cache_ttl_seconds: int = 900

    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', case_sensitive=False)

    @property
    def model_path_resolved(self) -> Path:
        return Path(self.model_path)

    @property
    def scaler_path_resolved(self) -> Path:
        return Path(self.scaler_path)


@lru_cache
def get_settings() -> Settings:
    return Settings()