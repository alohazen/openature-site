import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Config } from './config.ts';
import type { RunLog } from './log.ts';

export type ClaudeCfg = NonNullable<Config['models']['claude']>;
export type SpawnResult = { exitCode: number | null; stdout: string; stderr: string; timedOut: boolean };
export type Runner = (cmd: string[], input: string, cwd: string, timeoutMs: number) => Promise<SpawnResult>;

/** Error kinds that end Claude use for the rest of the run (the free path takes over). */
const LIMIT = /usage limit|limit reached|rate.?limit|hit your limit|out of (extra )?usage|5-hour limit|weekly limit|credit balance/i;
const AUTH = /\/login|not logged in|log ?in again|authenticat|oauth|token (has )?expired|expired token|invalid api key|unauthori[sz]ed|forbidden/i;

export const bunRunner: Runner = async (cmd, input, cwd, timeoutMs) => {
  const p = Bun.spawn(cmd, { cwd, stdin: 'pipe', stdout: 'pipe', stderr: 'pipe', env: { ...process.env, CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1' } });
  p.stdin.write(input); p.stdin.end();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; p.kill(); }, timeoutMs);
  const [stdout, stderr] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text()]);
  const exitCode = await p.exited;
  clearTimeout(timer);
  return { exitCode, stdout, stderr, timedOut };
};

/**
 * Claude through Claude Code in headless mode (`claude -p`), on Ivan's own subscription login.
 * No tools at all (`--tools ""`), no MCP servers, no settings, hooks or saved sessions: Claude only reads the
 * prompt and answers. Fetching pages and every write to the API stay in the agent's own code.
 * A plan limit or an expired login turns Claude off for the rest of the run; callers then use the free path.
 */
export class ClaudeCli {
  disabled: string | null = null;
  stats = { calls: 0, failures: 0, byModel: {} as Record<string, number>, seconds: 0, equivUsd: 0 };
  private cwd: string;
  constructor(private cfg: ClaudeCfg, private log: RunLog, private run: Runner = bunRunner) {
    // An empty working folder, so no project CLAUDE.md or settings are picked up.
    this.cwd = cfg.workDir ?? join(tmpdir(), 'openature-agent-claude');
    mkdirSync(this.cwd, { recursive: true });
  }

  /** Returns Claude's text answer, or null (after retries) on failure. */
  async ask(system: string, user: string, tier: 'check' | 'main'): Promise<{ text: string; model: string } | null> {
    if (this.disabled) return null;
    const model = tier === 'check' ? this.cfg.checkModel : this.cfg.model;
    const cmd = [this.cfg.bin, '-p', '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--setting-sources', '',
      '--no-session-persistence', '--permission-prompts', 'none', '--system-prompt', system];
    if (model) cmd.push('--model', model);
    const label = `claude/${model ?? 'default'}`;
    for (let attempt = 0; attempt <= this.cfg.retries; attempt++) {
      this.stats.calls++;
      const t0 = Date.now();
      let r: SpawnResult;
      try { r = await this.run(cmd, user, this.cwd, this.cfg.timeoutSeconds * 1000); }
      catch (e) { this.disable(`cannot start claude: ${String(e).slice(0, 120)}`); return null; }
      this.stats.seconds += (Date.now() - t0) / 1000;
      let out: any = null;
      try { out = JSON.parse(r.stdout); } catch {}
      if (out && !out.is_error && typeof out.result === 'string' && out.result.trim()) {
        this.stats.byModel[label] = (this.stats.byModel[label] ?? 0) + 1;
        if (typeof out.total_cost_usd === 'number') this.stats.equivUsd += out.total_cost_usd;
        return { text: out.result, model: label };
      }
      this.stats.failures++;
      const msg = `${out?.result ?? ''} ${out?.subtype ?? ''} ${r.stderr}`.replace(/\s+/g, ' ').trim().slice(0, 300);
      if (LIMIT.test(msg)) { this.disable(`plan limit reached: ${msg.slice(0, 120)}`); return null; }
      if (AUTH.test(msg)) { this.disable(`login problem: ${msg.slice(0, 120)}`); return null; }
      this.log.warn('claude.error', { model: label, attempt, timed_out: r.timedOut, exit: r.exitCode, message: msg });
      if (attempt < this.cfg.retries) await new Promise((res) => setTimeout(res, 5000 * (attempt + 1)));
    }
    return null;
  }

  private disable(reason: string) {
    this.disabled = reason;
    this.log.warn('claude.disabled', { reason });
  }
}
