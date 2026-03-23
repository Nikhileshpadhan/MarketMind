# MarketMind

MarketMind is a full-stack AI stock intelligence platform with a Vite + React frontend and a FastAPI backend. The app combines market data ingestion, a hybrid forecasting pipeline, and AI-generated summaries into a dark, dashboard-first experience.

## Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion, Recharts, Axios
- Backend: FastAPI, TensorFlow/Keras, scikit-learn, yFinance
- AI: Groq API for narrative summaries and recommendations

## Structure

```text
frontend/   React application
backend/    FastAPI service and ML pipeline
```

## Quick Start

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

Use a Python 3.11+ environment with TensorFlow support.

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Environment

- `frontend/.env.example`
- `backend/.env.example`

## Notes

- The backend includes graceful fallback behavior when TensorFlow or Groq are not configured.
- A placeholder `global_lstm.keras` path is configured under `backend/app/ml/artifacts/`.
