import logging

from fastapi import APIRouter, HTTPException, Query

from app.schemas.summary import SummaryRequest
from app.services.market_data import MarketDataService
from app.services.news_service import NewsSentimentService
from app.services.predictor import PredictionService
from app.services.summary_service import SummaryService

logger = logging.getLogger(__name__)

router = APIRouter()
market_data_service = MarketDataService()
prediction_service = PredictionService()
summary_service = SummaryService()
news_sentiment_service = NewsSentimentService()


@router.get('/health')
async def healthcheck() -> dict:
    return {'status': 'ok', 'service': 'marketmind-api'}


@router.get('/predict')
async def predict(ticker: str = Query(..., min_length=1, max_length=20)):
    try:
        history = await market_data_service.get_history(ticker.upper())
        return await prediction_service.predict(ticker.upper(), history)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception('Prediction pipeline failed for ticker %s', ticker.upper())
        raise HTTPException(status_code=500, detail=f'Prediction pipeline failed: {exc}') from exc


@router.post('/summary')
async def summary(payload: SummaryRequest):
    return await summary_service.generate(payload)


@router.get('/market/top-companies')
async def top_companies():
    companies = await market_data_service.get_top_companies()
    return {'companies': companies}


@router.get('/sentiment')
async def sentiment(ticker: str = Query(..., min_length=1, max_length=20)):
    try:
        return await news_sentiment_service.get_sentiment(ticker)
    except Exception as exc:
        logger.exception('Sentiment pipeline failed for ticker %s', ticker.upper())
        raise HTTPException(status_code=500, detail=f'Sentiment pipeline failed: {exc}') from exc