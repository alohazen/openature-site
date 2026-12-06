import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { normalizePath } from './seo/meta';
import './index.css';

const basename = import.meta.env.BASE_URL.replace(/\/$/, '');
const container = document.getElementById('root')!;

const app = (
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// Pre-rendered pages carry the path they were rendered for. Hydrate only when it matches the
// current URL; otherwise (404.html or SPA fallback serving another route) render from scratch.
const currentPath = normalizePath(window.location.pathname.slice(basename.length) || '/');
const prerenderedPath = container.dataset.prerendered;

if (prerenderedPath && prerenderedPath === currentPath && container.hasChildNodes()) {
  ReactDOM.hydrateRoot(container, app, {
    // Keep a record of hydration problems (window.__hydrationErrors) for checks, and log them.
    onRecoverableError(error, info) {
      const w = window as typeof window & { __hydrationErrors?: string[] };
      (w.__hydrationErrors ||= []).push(String((error as Error)?.message || error));
      console.error(error, info?.componentStack || '');
    },
  });
} else {
  container.replaceChildren();
  ReactDOM.createRoot(container).render(app);
}
