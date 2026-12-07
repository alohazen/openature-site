import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const AGENT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..');

export type Config = {
  contact: string;
  limits: Record<
    | 'briefQueries' | 'newsQueries' | 'reportQueries' | 'resultsPerQuery' | 'maxCandidatesPerRun'
    | 'maxDeepResearchPerRun' | 'maxHeldRetriesPerRun' | 'maxAttempts' | 'maxPagesPerCandidate'
    | 'pageChars' | 'articlesPerWeek' | 'minRecordsPerArticle' | 'runTimeLimitMinutes' | 'fieldbookPerRun', number>;
  thresholds: Record<
    | 'inAsia' | 'realEntity' | 'sustainability' | 'credibleSource' | 'evidenceToResearch'
    | 'evidenceToPublish' | 'publishConfidence', number>;
  models: {
    decisions: string; decisionsUrl: string; chat: string[]; ollama: string | null;
    chatTimeoutSeconds: number; ollamaTimeoutSeconds: number;
    /** Claude Code headless (`claude -p`) on the subscription login. model null = Claude Code's default model. */
    claude?: { bin: string; model: string | null; checkModel: string | null; timeoutSeconds: number; retries: number; workDir?: string | null };
  };
  politeness: { userAgent: string; perHostDelayMs: number; fetchTimeoutMs: number; maxBytes: number };
  rss: string[];
  fallbackTopics: string[];
  fallbackCountries: string[];
  notify: { outboxDir: string; command: string | null };
};

export type Provider = 'claude' | 'openrouter' | 'ollama';

export type Env = {
  /** claude (default): Claude Code headless; openrouter: Jev + free OpenRouter models; ollama: local model only. */
  LLM_PROVIDER: Provider;
  CLAUDE_BIN?: string;
  OPENROUTER_API_KEY?: string;
  OPENATURE_API_URL: string;
  AGENT_TOKEN?: string;
  OLLAMA_URL?: string;
};

export function loadConfig(path = process.env.AGENT_CONFIG ?? join(AGENT_DIR, 'config.json')): Config {
  return JSON.parse(readFileSync(path, 'utf8')) as Config;
}

/** Reads KEY=VALUE lines from an env file (default ~/.config/openature-agent/env), without overriding real env vars. */
export function loadEnv(path = process.env.AGENT_ENV_FILE ?? join(process.env.HOME ?? '.', '.config/openature-agent/env')): Env {
  if (existsSync(path)) {
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
  const p = (process.env.LLM_PROVIDER || 'claude').toLowerCase();
  return {
    LLM_PROVIDER: (['claude', 'openrouter', 'ollama'].includes(p) ? p : 'claude') as Provider,
    CLAUDE_BIN: process.env.CLAUDE_BIN || undefined,
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || undefined,
    OPENATURE_API_URL: process.env.OPENATURE_API_URL || 'http://127.0.0.1:8788',
    AGENT_TOKEN: process.env.AGENT_TOKEN || undefined,
    OLLAMA_URL: process.env.OLLAMA_URL || undefined,
  };
}
