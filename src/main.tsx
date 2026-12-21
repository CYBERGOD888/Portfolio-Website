import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './studio.css';
import App from './App';

const Entry = import.meta.env.DEV && location.pathname === '/admin'
  ? lazy(() => import('./Admin'))
  : App;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}><Entry /></Suspense>
  </StrictMode>
);
