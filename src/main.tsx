import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Production HTML is prerendered (scripts/prerender.mjs), so reuse that DOM.
// Hydrate after first paint so the visible content is never blocked by JS.
if (container.firstElementChild) {
  const hydrate = () => hydrateRoot(container, app);
  if ('requestIdleCallback' in window) requestIdleCallback(hydrate, { timeout: 2000 });
  else setTimeout(hydrate, 1);
} else {
  createRoot(container).render(app);
}
