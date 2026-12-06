// Server entry used only at build time by scripts/prerender.ts (vite build --ssr).
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';

export { getPageMeta, getPrerenderPaths, normalizePath, SITE_NAME, DEFAULT_DESCRIPTION } from './seo/meta';
export * as ecosystemData from './data/ecosystemData';
export * as openatureData from './data/openatureData';

/** Render the app at `path` (router path without base) to an HTML string. */
export function render(path: string, basename: string): string {
  const location = `${basename}${path === '/' ? '/' : path}`;
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={location} basename={basename || undefined}>
        <App />
      </StaticRouter>
    </React.StrictMode>
  );
}
