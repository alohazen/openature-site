// Downloads the published database (GET /v1/export) into src/data/generated/snapshot.json before a build.
// The site then renders records, links and articles from the database instead of the hand-written files.
//
//   bun scripts/fetch-data.ts                 uses OPENATURE_API_URL or the default API
//   OPENATURE_DATA=static bun scripts/...     keeps the committed snapshot (offline builds)
//
// If the API can't be reached, the committed snapshot stays as it is and the build goes on.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'src/data/generated/snapshot.json');
const api = (process.env.OPENATURE_API_URL || 'https://openature-api.gainulin-doing.workers.dev').replace(/\/$/, '');

if (process.env.OPENATURE_DATA === 'static') {
  console.log(`[fetch-data] OPENATURE_DATA=static: keeping ${existsSync(out) ? 'the committed snapshot' : 'the hand-written data'}`);
  process.exit(0);
}

try {
  const res = await fetch(`${api}/v1/export`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { entities?: unknown[]; articles?: unknown[]; links?: unknown[] };
  if (!Array.isArray(data.entities) || !Array.isArray(data.articles)) throw new Error('unexpected response shape');
  if (data.entities.length === 0) throw new Error('export has no records; refusing to replace the snapshot');
  // Drop the timestamp so the file only changes when the data does.
  const { generated_at: _ignored, ...stable } = data as Record<string, unknown>;
  const text = JSON.stringify(stable, null, 1) + '\n';
  mkdirSync(path.dirname(out), { recursive: true });
  const changed = !existsSync(out) || readFileSync(out, 'utf8') !== text;
  writeFileSync(out, text);
  console.log(
    `[fetch-data] ${data.entities.length} records, ${data.links?.length ?? 0} links, ${data.articles.length} articles from ${api}` +
      (changed ? ' (updated)' : ' (unchanged)'),
  );
} catch (err) {
  console.warn(`[fetch-data] could not read ${api}/v1/export (${(err as Error).message}); keeping the existing snapshot`);
}
