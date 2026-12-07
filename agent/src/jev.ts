import type { Config, Env } from './config.ts';
import type { RunLog } from './log.ts';
import type { LLM } from './llm.ts';

/** Question specs in the OpenRouter Decisions API format (typesafe/jev-*). */
export type Question =
  | { type: 'noul'; instructions: string; criteria?: { true: string; false: string } }
  | { type: 'choice'; instructions: string; criteria: Record<string, string> }
  | { type: 'score'; instructions: string; criteria: string[] };

export type Answer =
  | { type: 'noul'; noul: number; confidence?: number }
  | { type: 'choice'; choice: string; probabilities?: Record<string, number>; confidence?: number }
  | { type: 'score'; score: number; confidence?: number }
  | { type: 'refusal' };

export type Decision = { answers: Record<string, Answer>; via: string; cost: number };

/**
 * Typed yes/no, choice and score checks. With LLM_PROVIDER=claude they go to Claude (Haiku) as a JSON prompt.
 * With LLM_PROVIDER=openrouter the first choice is TypeSafe Jev via OpenRouter's alpha Decisions API
 * (a fraction of a cent per candidate). When there is no key, no credit (402) or any error, the same
 * questions go to a free chat model that must answer in JSON. A missing answer fails closed.
 */
export class Decider {
  jevDisabled: string | null = null;
  stats = { jev: 0, fallback: 0, failed: 0, costUsd: 0 };
  constructor(private cfg: Config['models'], private env: Env, private llm: LLM, private log: RunLog) {
    if (env.LLM_PROVIDER !== 'openrouter') this.jevDisabled = `provider ${env.LLM_PROVIDER}`;
    else if (!env.OPENROUTER_API_KEY) this.jevDisabled = 'no OPENROUTER_API_KEY';
  }

  async decide(state: string, questions: Record<string, Question>): Promise<Decision | null> {
    if (!this.jevDisabled) {
      const r = await this.jev(state, questions);
      if (r) return r;
    }
    return this.fallback(state, questions);
  }

  private async jev(state: string, questions: Record<string, Question>): Promise<Decision | null> {
    try {
      const res = await fetch(this.cfg.decisionsUrl, {
        method: 'POST',
        signal: AbortSignal.timeout(60_000),
        headers: { Authorization: `Bearer ${this.env.OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: this.cfg.decisions, state, questions }),
      });
      if (!res.ok) {
        const body = (await res.text()).slice(0, 300);
        // 402 no credit, 401/403 key or spend limit, 404 model gone: stop trying Jev for this run.
        if ([401, 402, 403, 404].includes(res.status)) this.jevDisabled = `HTTP ${res.status}`;
        this.log.warn('jev.http', { status: res.status, body });
        return null;
      }
      const data: any = await res.json();
      this.stats.jev++;
      const cost = typeof data.usage?.cost === 'number' ? data.usage.cost : 0;
      this.stats.costUsd += cost;
      return { answers: data.answers ?? {}, via: data.model ?? this.cfg.decisions, cost };
    } catch (e) {
      this.log.warn('jev.error', { error: String(e) });
      return null;
    }
  }

  private async fallback(state: string, questions: Record<string, Question>): Promise<Decision | null> {
    const lines = Object.entries(questions).map(([k, q]) => {
      if (q.type === 'noul') return `- "${k}": true or false. Question: ${q.instructions}${q.criteria ? ` YES means: ${q.criteria.true} NO means: ${q.criteria.false}` : ''}`;
      if (q.type === 'choice') return `- "${k}": exactly one of ${JSON.stringify(Object.keys(q.criteria))}. Question: ${q.instructions} Options: ${Object.entries(q.criteria).map(([o, d]) => `${o} = ${d}`).join('; ')}`;
      return `- "${k}": integer score 0-${q.criteria.length - 1}. Question: ${q.instructions} Levels: ${q.criteria.map((c, i) => `${i} = ${c}`).join('; ')}`;
    });
    const system = 'You are a strict fact checker for a sustainability database about Asia. Judge only from the evidence given. If the evidence does not show something, answer low. Reply with one JSON object and nothing else.';
    const user = `EVIDENCE:\n${state}\n\nAnswer these questions. Return JSON with exactly these keys:\n${lines.join('\n')}`;
    const r = await this.llm.json<Record<string, unknown>>(system, user, { maxTokens: 400, tier: 'check', validate: (v) => typeof v === 'object' && !Array.isArray(v) });
    if (!r) { this.stats.failed++; return null; }
    this.stats.fallback++;
    const answers: Record<string, Answer> = {};
    for (const [k, q] of Object.entries(questions)) {
      const v = r.value[k];
      if (q.type === 'noul') {
        const n = typeof v === 'boolean' ? (v ? 0.9 : 0.1) : /^(yes|true)$/i.test(String(v)) ? 0.9 : /^(no|false)$/i.test(String(v)) ? 0.1 : Number(v);
        if (Number.isFinite(n)) answers[k] = { type: 'noul', noul: Math.min(1, Math.max(0, n)) };
      } else if (q.type === 'choice') {
        if (typeof v === 'string' && v in q.criteria) answers[k] = { type: 'choice', choice: v };
      } else {
        const n = Number(v);
        if (Number.isFinite(n)) answers[k] = { type: 'score', score: Math.min(q.criteria.length - 1, Math.max(0, n)) };
      }
    }
    return { answers, via: r.model, cost: 0 };
  }
}

/** Read answers fail-closed: refusals, missing keys and wrong types become the given default. */
export const yes = (d: Decision | null, k: string): number => {
  const a = d?.answers[k]; return a?.type === 'noul' ? a.noul : 0;
};
export const choice = (d: Decision | null, k: string): string | null => {
  const a = d?.answers[k]; return a?.type === 'choice' ? a.choice : null;
};
export const score = (d: Decision | null, k: string): number => {
  const a = d?.answers[k]; return a?.type === 'score' ? a.score : 0;
};
