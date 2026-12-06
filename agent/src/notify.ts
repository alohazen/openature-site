import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, isAbsolute } from 'node:path';
import { spawnSync } from 'node:child_process';
import type { Config } from './config.ts';
import { AGENT_DIR } from './config.ts';

export type RunStats = {
  run_id: string; dry_run: boolean; started_at: string; finished_at?: string;
  leads: number; duplicates: number; rejected: number; researched: number; published: number; held: number; retried: number;
  links: number; articles: number; errors: number; checks_via: Record<string, number>; jev_cost_usd: number; llm_calls: number;
  added: { name: string; pillar: string; country: string; slug?: string; url?: string }[];
  connections: { from: string; relation: string; to: string }[];
  articles_written: { title: string; kind: string; slug: string }[];
  held_back: { name: string; reason: string }[];
  notes: string[];
};

/** The short Telegram text for Ivan (plain text, under ~3500 characters). */
export function summaryText(s: RunStats, siteUrl = 'https://alohazen.github.io/openature-site'): string {
  const L: string[] = [];
  L.push(`${s.dry_run ? '[DRY RUN, nothing published] ' : ''}Openature research run ${s.started_at.slice(0, 10)}`);
  L.push(`Added ${s.published} · held ${s.held} · links ${s.links} · articles ${s.articles} (from ${s.leads} leads, ${s.duplicates} already known, ${s.rejected} rejected)`);
  if (s.added.length) {
    L.push('', 'Added:');
    for (const a of s.added.slice(0, 12)) L.push(`• ${a.name} (${a.pillar}, ${a.country})${a.url ? ` ${a.url}` : ''}`);
    if (s.added.length > 12) L.push(`• …and ${s.added.length - 12} more`);
  }
  if (s.connections.length) {
    L.push('', 'New connections:');
    for (const c of s.connections.slice(0, 8)) L.push(`• ${c.from} → ${c.relation.replace(/_/g, ' ')} → ${c.to}`);
  }
  if (s.articles_written.length) {
    L.push('', 'Written:');
    for (const a of s.articles_written) L.push(`• ${a.kind}: ${a.title} ${siteUrl}/journal/${a.slug}`);
  }
  if (s.held_back.length) {
    L.push('', 'Held back (retry next run):');
    for (const h of s.held_back.slice(0, 6)) L.push(`• ${h.name}: ${h.reason}`);
  }
  if (s.notes.length) L.push('', ...s.notes.map((n) => `Note: ${n}`));
  L.push('', `To undo: reply "remove <name>". Run ${s.run_id}`);
  return L.join('\n').slice(0, 3800);
}

/**
 * Delivery. Always writes the summary to the outbox (outbox/<run>.txt and outbox/latest.txt), which the
 * Hermes/Jeison side can pick up. If config.notify.command is set (and this is not a dry run, and --notify was
 * given), it is run with the summary on stdin. Nothing is sent to Telegram by default.
 */
export function deliver(cfg: Config, s: RunStats, text: string, allowSend: boolean): { outbox: string; sent: boolean; detail?: string } {
  const dir = isAbsolute(cfg.notify.outboxDir) ? cfg.notify.outboxDir : join(AGENT_DIR, cfg.notify.outboxDir);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${s.started_at.slice(0, 10)}_${s.run_id}${s.dry_run ? '_dry' : ''}.txt`);
  writeFileSync(file, text + '\n');
  writeFileSync(join(dir, `${s.run_id}.json`), JSON.stringify(s, null, 1));
  if (!s.dry_run) copyFileSync(file, join(dir, 'latest.txt'));
  if (!allowSend || s.dry_run || !cfg.notify.command) return { outbox: file, sent: false };
  const r = spawnSync('/bin/sh', ['-c', cfg.notify.command], { input: text, encoding: 'utf8', timeout: 60_000 });
  return { outbox: file, sent: r.status === 0, detail: (r.stderr || r.stdout || '').slice(0, 300) };
}
