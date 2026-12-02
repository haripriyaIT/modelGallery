// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ModelsPage from './pages/ModelsPage';
import ModelDetailPage from './pages/ModelDetailPage';

// Scroll to top on route change
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/models" element={<ModelsPage />} />
          <Route path="/models/:modelId" element={<ModelDetailPage />} />
          <Route path="*" element={
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-5">
              <p className="text-6xl">🌌</p>
              <h2 className="text-3xl font-bold text-white">404 — Page Not Found</h2>
              <p className="text-[#94a3b8]">The page you're looking for doesn't exist in this dimension.</p>
              <a href="/" className="btn-primary mt-2">Go Home</a>
            </div>
          } />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
