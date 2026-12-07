/**
 * Openature research agent.
 *   bun src/main.ts run [--dry-run] [--mock] [--max-leads N] [--no-articles] [--notify] [--quiet]
 *
 * --dry-run   read from the API (or the mock) but write nothing: prints what it would publish.
 * --mock      start the local mock API in this process (no Worker needed).
 * --notify    allow config.notify.command to send the summary (never in dry-run). Off by default.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AGENT_DIR, loadConfig, loadEnv } from './config.ts';
import { RunLog } from './log.ts';
import { Fetcher } from './fetcher.ts';
import { LLM } from './llm.ts';
import { Decider } from './jev.ts';
import { DryRunApi, HttpApi, type AgentApi } from './api.ts';
import { createMockHandler, seedState } from './mock-api.ts';
import { buildBrief } from './brief.ts';
import { runResearch } from './research.ts';
import { writeArticles } from './articles.ts';
import { deliver, summaryText, type RunStats } from './notify.ts';

const args = process.argv.slice(2);
const flag = (f: string) => args.includes(f);
const opt = (f: string) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };

async function main() {
  if (args[0] !== 'run') { console.log('usage: bun src/main.ts run [--dry-run] [--mock] [--max-leads N] [--no-articles] [--notify]'); process.exit(2); }
  const dry = flag('--dry-run');
  const cfg = loadConfig();
  const env = loadEnv();
  const log = new RunLog(join(AGENT_DIR, 'logs'), flag('--quiet'));

  // One run at a time.
  const lock = join(AGENT_DIR, '.run.lock');
  if (existsSync(lock)) {
    const pid = Number(readFileSync(lock, 'utf8'));
    let alive = false; try { process.kill(pid, 0); alive = true; } catch {}
    if (alive) { console.error(`another run is in progress (pid ${pid})`); process.exit(1); }
  }
  writeFileSync(lock, String(process.pid));
  const unlock = () => { try { rmSync(lock); } catch {} };
  process.on('exit', unlock);

  let base = env.OPENATURE_API_URL, token = env.AGENT_TOKEN;
  if (flag('--mock')) {
    const server = Bun.serve({ port: 0, hostname: '127.0.0.1', fetch: createMockHandler(seedState(), 'dev-token') });
    base = `http://127.0.0.1:${server.port}`; token = 'dev-token';
  }
  const http = new HttpApi(base, token, log);
  const api: AgentApi = dry ? new DryRunApi(http, log) : http;
  if (!dry && !token) { console.error('AGENT_TOKEN is missing (env file). Use --dry-run to test without it.'); process.exit(1); }

  const fetcher = new Fetcher(cfg.politeness);
  const llm = new LLM(cfg.models, env, log);
  const decider = new Decider(cfg.models, env, llm, log);
  const started = new Date();
  const stats: RunStats = {
    run_id: '', dry_run: dry, started_at: started.toISOString(), leads: 0, duplicates: 0, rejected: 0, researched: 0, published: 0, held: 0, retried: 0,
    links: 0, articles: 0, errors: 0, checks_via: {}, jev_cost_usd: 0, llm_calls: 0, added: [], connections: [], articles_written: [], held_back: [], notes: [],
  };

  const [topics, regions] = await Promise.all([api.topics(), api.regions()]);
  if (!regions.length) stats.notes.push('API returned no regions; using fallback countries (records cannot be published without region slugs).');
  const brief = buildBrief(cfg, topics, regions, started);
  const runId = await api.createRun(brief);
  stats.run_id = runId;
  log.start(runId);
  log.info('run.start', { run_id: runId, dry, api: base, topics: topics.length, regions: regions.length, queries: brief.queries.length });
  log.info('run.models', { provider: env.LLM_PROVIDER, claude: cfg.models.claude?.bin ?? null });
  if (env.LLM_PROVIDER === 'openrouter' && decider.jevDisabled) stats.notes.push(`Jev checks off (${decider.jevDisabled}); used a free model instead.`);

  const ctx = { api, cfg, log, fetcher, llm, decider, deadline: started.getTime() + cfg.limits.runTimeLimitMinutes * 60000, maxLeads: opt('--max-leads') ? Number(opt('--max-leads')) : undefined };
  try {
    await runResearch(ctx, runId, brief, topics, regions, stats);
  } catch (e) {
    stats.errors++; stats.notes.push(`Research stopped early: ${String(e).slice(0, 160)}`);
    log.error('run.research_error', { error: String(e) });
  }
  if (!flag('--no-articles')) {
    try {
      const a = await writeArticles(api, llm, cfg, log, runId, started);
      stats.articles = a.written.length;
      stats.articles_written = a.written.map((w) => ({ title: w.title, kind: w.kind, slug: w.slug }));
      if (a.skipped) log.info('articles.skipped', { reason: a.skipped });
    } catch (e) { stats.errors++; log.error('articles.error', { error: String(e) }); }
  }
  if (env.LLM_PROVIDER === 'openrouter' && decider.jevDisabled && !stats.notes.some((n) => n.startsWith('Jev'))) stats.notes.push(`Jev checks off (${decider.jevDisabled}); used a free model instead.`);
  if (llm.claude) {
    const c = llm.claude.stats;
    if (llm.claude.disabled) stats.notes.push(`Claude stopped during the run (${llm.claude.disabled}); the rest used the free models.`);
    else if (c.failures) stats.notes.push(`Claude failed ${c.failures} of ${c.calls} calls; those used the free models.`);
    log.info('claude.usage', { calls: c.calls, failures: c.failures, by_model: c.byModel, seconds: Math.round(c.seconds), equivalent_usd: Math.round(c.equivUsd * 100) / 100 });
  }
  stats.jev_cost_usd = Math.round((decider.stats.costUsd + llm.usage.costUsd) * 10000) / 10000;
  stats.llm_calls = llm.usage.calls + (llm.claude?.stats.calls ?? 0);
  stats.finished_at = new Date().toISOString();

  const text = summaryText(stats);
  await api.finishRun(runId, { ...stats, decider: decider.stats, llm: llm.usage, claude: llm.claude?.stats ?? null }, text);
  const d = deliver(cfg, stats, text, flag('--notify'));
  log.info('run.finish', { published: stats.published, held: stats.held, rejected: stats.rejected, articles: stats.articles, outbox: d.outbox, sent: d.sent });

  if (dry && api instanceof DryRunApi) {
    const out = join(AGENT_DIR, 'logs', `${runId}_dry-run-writes.json`);
    mkdirSync(join(AGENT_DIR, 'logs'), { recursive: true });
    writeFileSync(out, JSON.stringify(api.writes, null, 1));
    const ents = api.writes.filter((w) => w.call === 'POST /v1/agent/entities');
    console.log(`\n=== DRY RUN: would publish ${ents.length} records, ${api.writes.filter((w) => w.call === 'POST /v1/agent/articles').length} articles (full payloads: ${out}) ===`);
    for (const w of ents) { const e = w.body as any; console.log(`- ${e.name} [${e.pillar}, ${e.country}] ${e.summary}\n  sources: ${e.sources.map((s: any) => s.url).join(' ')}`); }
  }
  console.log(`\n--- Telegram summary (${d.sent ? 'sent' : 'not sent, saved to ' + d.outbox}) ---\n${text}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
