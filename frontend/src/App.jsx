import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import LoadingState from './components/LoadingState';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const RankingsPage = lazy(() => import('./pages/RankingsPage'));
const SentimentPage = lazy(() => import('./pages/SentimentPage'));

function App() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background px-6 py-10"><LoadingState label="Loading MarketMind experience..." /></div>}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/rankings" element={<RankingsPage />} />
        <Route path="/sentiment" element={<SentimentPage />} />
      </Routes>
    </Suspense>
  );
}

export default App;