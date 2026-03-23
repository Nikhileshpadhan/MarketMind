from pydantic import BaseModel, Field


class PricePoint(BaseModel):
    date: str
    close: float


class ForecastPoint(BaseModel):
    date: str
    value: float


class PredictionResponse(BaseModel):
    ticker: str
    current_price: float
    predicted_price: float
    trend: str
    confidence: float = Field(ge=0, le=1)
    projected_return: float
    history: list[PricePoint]
    prediction_series: list[ForecastPoint]
    indicators: dict[str, float]
    data_source: str