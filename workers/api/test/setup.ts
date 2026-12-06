import { env } from 'cloudflare:test';
import { applyD1Migrations } from 'cloudflare:test';
import seed from './seed.sql?raw';

await applyD1Migrations(env.DB, (env as unknown as { TEST_MIGRATIONS: never }).TEST_MIGRATIONS);
const already = await env.DB.prepare(`SELECT count(*) AS n FROM entities`).first<{ n: number }>();
if (!already?.n) {
  const statements = seed
    .split(/;\s*\n/)
    .map((s) => s.replace(/^\s*--.*$/gm, '').trim())
    .filter(Boolean)
    .map((s) => env.DB.prepare(s.replace(/\\n/g, '\n')));
  await env.DB.batch(statements);
}
