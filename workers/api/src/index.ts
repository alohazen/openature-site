// Openature API + MCP Worker. Routes are documented in ../README.md and docs/IMPLEMENTATION.md.

import { Hono, type Context } from 'hono';
import { type Env, HttpError, clampInt, site } from './lib';
import { searchEntities, getEntity, getGraph, listArticles, getArticle, listTopics, listRegions, getStats } from './read';
import { handleForm } from './forms';
import { agent } from './agent';
import { handleMcp } from './mcp';
import { buildExport } from './export';

type C = Context<{ Bindings: Env }>;
const app = new Hono<{ Bindings: Env }>();

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, PATCH, OPTIONS',
  'access-control-allow-headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID',
  'access-control-expose-headers': 'Mcp-Session-Id, Mcp-Protocol-Version',
  'access-control-max-age': '86400',
};
const PUBLIC_CACHE = 'public, max-age=60, s-maxage=300, stale-while-revalidate=600';

app.options('*', () => new Response(null, { status: 204, headers: CORS }));

app.use('*', async (c, next) => {
  await next();
  // Responses from the cache can have immutable headers: copy before adding CORS.
  const res = new Response(c.res.body, c.res);
  for (const [k, v] of Object.entries(CORS)) res.headers.set(k, v);
  res.headers.set('x-content-type-options', 'nosniff');
  c.res = res;
});

app.onError((err, c) => {
  if (err instanceof HttpError) {
    return c.json({ error: { code: err.code, message: err.message, ...(err.details ? (err.details as object) : {}) } }, err.status as 400);
  }
  console.error('unhandled', err);
  return c.json({ error: { code: 'internal', message: 'Internal error' } }, 500);
});
app.notFound((c) => c.json({ error: { code: 'not_found', message: 'No such endpoint. See GET /' } }, 404));

/** Serve a public GET from the edge cache when EDGE_CACHE is "on" (needs a custom domain to take effect). */
async function cached(c: C, compute: () => Promise<unknown>): Promise<Response> {
  const useCache = c.env.EDGE_CACHE === 'on' && typeof caches !== 'undefined';
  const key = new Request(c.req.url, { method: 'GET' });
  if (useCache) {
    const hit = await caches.default.match(key);
    if (hit) return hit;
  }
  const data = await compute();
  if (data === null || data === undefined) throw new HttpError(404, 'not_found', 'Not found');
  const res = new Response(JSON.stringify(data), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': PUBLIC_CACHE },
  });
  if (useCache) c.executionCtx.waitUntil(caches.default.put(key, res.clone()));
  return res;
}

const q = (c: C, k: string) => c.req.query(k)?.trim() || undefined;

app.get('/', (c) =>
  c.json({
    name: 'Openature API',
    about: 'Source-linked database of sustainability in Asia. Free to read; please cite the `url` of each record.',
    site: site(c.env),
    mcp: new URL('/mcp', c.req.url).toString(),
    endpoints: [
      'GET /v1/search?q=&pillar=&country=&topic=&limit=&offset=',
      'GET /v1/entities/:idOrSlug',
      'GET /v1/entities/:idOrSlug/graph?depth=1|2',
      'GET /v1/articles?kind=&topic=&q=&limit=&offset=',
      'GET /v1/articles/:slug',
      'GET /v1/topics',
      'GET /v1/regions?kind=',
      'GET /v1/stats',
      'GET /v1/export (every public record; the open dataset, CC BY 4.0)',
      'POST /v1/forms/:kind (newsletter, submission, correction, research_request)',
    ],
  }),
);

app.get('/v1/search', (c) =>
  cached(c, () =>
    searchEntities(c.env, {
      q: q(c, 'q'), pillar: q(c, 'pillar'), country: q(c, 'country'), topic: q(c, 'topic'),
      limit: clampInt(q(c, 'limit'), 20, 1, 100), offset: clampInt(q(c, 'offset'), 0, 0, 10000),
    }),
  ),
);
app.get('/v1/entities/:id/graph', (c) => cached(c, () => getGraph(c.env, c.req.param('id'), q(c, 'depth') === '2' ? 2 : 1)));
app.get('/v1/entities/:id', (c) => cached(c, () => getEntity(c.env, c.req.param('id'))));
app.get('/v1/articles', (c) =>
  cached(c, async () => ({
    results: await listArticles(c.env, {
      kind: q(c, 'kind'), topic: q(c, 'topic'), q: q(c, 'q'),
      limit: clampInt(q(c, 'limit'), 20, 1, 100), offset: clampInt(q(c, 'offset'), 0, 0, 10000),
    }),
  })),
);
app.get('/v1/articles/:slug', (c) => cached(c, () => getArticle(c.env, c.req.param('slug'))));
app.get('/v1/topics', (c) => cached(c, async () => ({ results: await listTopics(c.env) })));
app.get('/v1/regions', (c) => cached(c, async () => ({ results: await listRegions(c.env, q(c, 'kind')) })));
app.get('/v1/stats', (c) => cached(c, () => getStats(c.env)));
app.get('/v1/export', (c) => cached(c, () => buildExport(c.env)));

app.post('/v1/forms/:kind', async (c) => c.json(await handleForm(c.env, c.req.raw, c.req.param('kind')), 201));

app.route('/v1/agent', agent);

app.all('/mcp', (c) => handleMcp(c.env, c.req.raw));

export default app;
