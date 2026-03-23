import client from './client';

export async function fetchPrediction(ticker) {
  const { data } = await client.get('/predict', { params: { ticker } });
  return data;
}

export async function fetchSummary(payload) {
  const { data } = await client.post('/summary', payload);
  return data;
}

export async function fetchTopCompanies() {
  const { data } = await client.get('/market/top-companies');
  return data;
}

export async function fetchSentiment(ticker) {
  const { data } = await client.get('/sentiment', { params: { ticker } });
  return data;
}

export async function fetchHealth() {
  const { data } = await client.get('/health');
  return data;
}