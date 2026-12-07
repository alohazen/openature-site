import type { Config, Env } from './config.ts';
import type { RunLog } from './log.ts';
import { parseJsonLoose } from './util.ts';
import { ClaudeCli, type Runner } from './claude.ts';

export type ChatMsg = { role: 'system' | 'user' | 'assistant'; content: string };
export type Usage = { calls: number; failures: number; byModel: Record<string, number>; costUsd: number };

/**
 * With LLM_PROVIDER=claude (the default), Claude Code headless answers first: Haiku for checks, the default
 * model for extraction and writing. If Claude is unavailable (plan limit, expired login) or fails, the free path
 * below takes over.
 * Free path: OpenRouter ":free" models in order, then Ollama on the VPS.
 * Every call asks for JSON and is parsed loosely; a reply that is not valid JSON counts as a failure
 * and the next model is tried.
 */
export class LLM {
  usage: Usage = { calls: 0, failures: 0, byModel: {}, costUsd: 0 };
  private dead = new Set<string>(); // models that returned 404/402 this run
  claude: ClaudeCli | null = null;
  constructor(private cfg: Config['models'], private env: Env, private log: RunLog, claudeRunner?: Runner) {
    if (process.env.OLLAMA_MODEL) this.cfg = { ...cfg, ollama: process.env.OLLAMA_MODEL };
    if (env.LLM_PROVIDER === 'claude' && cfg.claude) {
      this.claude = new ClaudeCli({ ...cfg.claude, bin: env.CLAUDE_BIN ?? cfg.claude.bin }, log, claudeRunner);
    }
  }

  async json<T>(system: string, user: string, opts: { maxTokens?: number; validate?: (v: any) => boolean; tier?: 'check' | 'main' } = {}): Promise<{ value: T; model: string } | null> {
    if (this.claude && !this.claude.disabled) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const r = await this.claude.ask(system, user, opts.tier ?? 'main');
        if (!r) break;
        const v = parseJsonLoose<T>(r.text);
        if (v !== null && (!opts.validate || opts.validate(v))) return { value: v, model: r.model };
        this.usage.failures++;
        this.log.warn('llm.bad_json', { model: r.model, sample: r.text.slice(0, 200) });
      }
    }
    const messages: ChatMsg[] = [{ role: 'system', content: system }, { role: 'user', content: user }];
    const models = this.env.OPENROUTER_API_KEY && this.env.LLM_PROVIDER !== 'ollama' ? this.cfg.chat.filter((m) => !this.dead.has(m)) : [];
    for (const model of models) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const text = await this.openrouter(model, messages, opts.maxTokens ?? 2000);
        if (text === null) break;
        const v = parseJsonLoose<T>(text);
        if (v !== null && (!opts.validate || opts.validate(v))) return { value: v, model };
        this.usage.failures++;
        this.log.warn('llm.bad_json', { model, sample: text.slice(0, 200) });
      }
    }
    if (this.cfg.ollama && this.env.OLLAMA_URL) {
      const text = await this.ollama(messages, opts.maxTokens ?? 2000);
      if (text !== null) {
        const v = parseJsonLoose<T>(text);
        if (v !== null && (!opts.validate || opts.validate(v))) return { value: v, model: `ollama/${this.cfg.ollama}` };
        this.usage.failures++;
        this.log.warn('llm.bad_json', { model: 'ollama', sample: text.slice(0, 200) });
      }
    }
    return null;
  }

  private async openrouter(model: string, messages: ChatMsg[], maxTokens: number): Promise<string | null> {
    this.usage.calls++;
    for (let retry = 0; retry < 3; retry++) {
      try {
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(this.cfg.chatTimeoutSeconds * 1000),
          headers: {
            Authorization: `Bearer ${this.env.OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'X-Title': 'Openature research agent',
          },
          body: JSON.stringify({
            model, messages, max_tokens: maxTokens, temperature: 0.1,
            response_format: { type: 'json_object' },
            reasoning: { effort: 'low' },
          }),
        });
        if (res.status === 429 || res.status >= 500) { await new Promise((r) => setTimeout(r, 5000 * (retry + 1))); continue; }
        if (!res.ok) {
          this.log.warn('llm.http', { model, status: res.status, body: (await res.text()).slice(0, 200) });
          if ([400, 401, 402, 403, 404].includes(res.status)) this.dead.add(model);
          return null;
        }
        const data: any = await res.json();
        const text = data.choices?.[0]?.message?.content;
        this.usage.byModel[model] = (this.usage.byModel[model] ?? 0) + 1;
        if (typeof data.usage?.cost === 'number') this.usage.costUsd += data.usage.cost;
        return typeof text === 'string' && text.trim() ? text : null;
      } catch (e) {
        this.log.warn('llm.error', { model, error: String(e) });
      }
    }
    return null;
  }

  private async ollama(messages: ChatMsg[], maxTokens: number): Promise<string | null> {
    this.usage.calls++;
    try {
      const res = await fetch(`${this.env.OLLAMA_URL}/api/chat`, {
        method: 'POST',
        signal: AbortSignal.timeout(this.cfg.ollamaTimeoutSeconds * 1000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: this.cfg.ollama, messages, stream: false, format: 'json', think: false, options: { temperature: 0.1, num_predict: maxTokens, num_ctx: 16384 } }),
      });
      if (!res.ok) { this.log.warn('llm.ollama_http', { status: res.status }); return null; }
      const data: any = await res.json();
      const key = `ollama/${this.cfg.ollama}`;
      this.usage.byModel[key] = (this.usage.byModel[key] ?? 0) + 1;
      return data.message?.content ?? null;
    } catch (e) {
      this.log.warn('llm.ollama_error', { error: String(e) });
      return null;
    }
  }
}
