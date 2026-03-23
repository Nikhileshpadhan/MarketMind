from pydantic import BaseModel, Field


class SummaryRequest(BaseModel):
    ticker: str
    current_price: float
    predicted_price: float
    trend: str
    confidence: float = Field(ge=0, le=1)
    projected_return: float


class SummaryResponse(BaseModel):
    summary: str
    insights: list[str]
    recommendation: str
    rationale: str