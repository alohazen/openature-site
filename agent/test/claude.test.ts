import { describe, expect, test } from 'bun:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LLM } from '../src/llm.ts';
import { Decider, yes } from '../src/jev.ts';
import { loadConfig, type Env } from '../src/config.ts';
import { RunLog } from '../src/log.ts';
import type { Runner } from '../src/claude.ts';

const cfg = loadConfig();
const log = new RunLog(mkdtempSync(join(tmpdir(), 'oa-log-')), true);
const env: Env = { LLM_PROVIDER: 'claude', OPENATURE_API_URL: 'http://x' }; // no OpenRouter key, no Ollama
const ok = (result: string) => ({ exitCode: 0, stdout: JSON.stringify({ type: 'result', is_error: false, result, total_cost_usd: 0.001 }), stderr: '', timedOut: false });

describe('Claude provider (claude -p)', () => {
  test('runs with no tools, no MCP, no settings; Haiku for checks, default model for writing', async () => {
    const calls: string[][] = [];
    const run: Runner = async (cmd) => { calls.push(cmd); return ok('```json\n{"in_asia": true, "evidence": 7}\n```'); };
    const llm = new LLM(cfg.models, env, log, run);
    const d = new Decider(cfg.models, env, llm, log);
    expect(d.jevDisabled).toBe('provider claude');
    const r = await d.decide('Green Refill Station, Chiang Mai', { in_asia: { type: 'noul', instructions: 'In Asia?' }, evidence: { type: 'score', instructions: 'Evidence', criteria: Array(11).fill('x') } });
    expect(yes(r, 'in_asia')).toBe(0.9);
    expect(r?.via).toBe('claude/haiku');
    const c = calls[0];
    expect(c[0]).toBe(cfg.models.claude!.bin);
    expect(c.slice(c.indexOf('--tools'), c.indexOf('--tools') + 2)).toEqual(['--tools', '']);
    expect(c).toContain('--strict-mcp-config');
    expect(c).toContain('--no-session-persistence');
    expect(c.join(' ')).not.toMatch(/Bash|dangerously|bypassPermissions/);
    expect(c.slice(c.indexOf('--model'), c.indexOf('--model') + 2)).toEqual(['--model', 'haiku']);

    await llm.json('sys', 'write', { tier: 'main' });
    expect(calls[1]).not.toContain('--model'); // Claude Code's default model
  });

  test('a plan limit turns Claude off for the run and falls back', async () => {
    let n = 0;
    const run: Runner = async () => { n++; return { exitCode: 1, stdout: JSON.stringify({ is_error: true, result: "Claude AI usage limit reached|1765000000" }), stderr: '', timedOut: false }; };
    const llm = new LLM(cfg.models, env, log, run);
    expect(await llm.json('s', 'u')).toBeNull(); // no free model configured in this test env
    expect(llm.claude!.disabled).toMatch(/plan limit/);
    await llm.json('s', 'u');
    expect(n).toBe(1); // not called again this run
  });

  test('an expired login turns Claude off', async () => {
    const run: Runner = async () => ({ exitCode: 1, stdout: '', stderr: 'OAuth token has expired. Please run /login', timedOut: false });
    const llm = new LLM(cfg.models, env, log, run);
    await llm.json('s', 'u');
    expect(llm.claude!.disabled).toMatch(/login/);
  });

  test('a timeout is retried, then gives up without disabling', async () => {
    let n = 0;
    const run: Runner = async () => { n++; return n === 1 ? { exitCode: null, stdout: '', stderr: '', timedOut: true } : ok('{"name":"A","summary":"B"}'); };
    const llm = new LLM({ ...cfg.models, claude: { ...cfg.models.claude!, retries: 1 } }, env, log, run);
    const origSetTimeout = globalThis.setTimeout;
    (globalThis as any).setTimeout = (f: () => void) => origSetTimeout(f, 0);
    try {
      const r = await llm.json<{ name: string }>('s', 'u');
      expect(r?.value.name).toBe('A');
    } finally { (globalThis as any).setTimeout = origSetTimeout; }
    expect(n).toBe(2);
    expect(llm.claude!.disabled).toBeNull();
  });

  test('LLM_PROVIDER=openrouter does not start Claude', () => {
    const llm = new LLM(cfg.models, { ...env, LLM_PROVIDER: 'openrouter' }, log);
    expect(llm.claude).toBeNull();
  });
});
