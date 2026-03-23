from pydantic import BaseModel


class SentimentArticle(BaseModel):
    title: str
    source: str
    url: str
    published_at: str
    description: str
    sentiment_score: float


class SentimentResponse(BaseModel):
    ticker: str
    label: str
    score: float
    summary: str
    article_count: int
    data_source: str
    scoring_model: str
    articles: list[SentimentArticle]