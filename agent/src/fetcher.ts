import type { Config } from './config.ts';
import { sleep } from './util.ts';

export type Page = { url: string; finalUrl: string; status: number; contentType: string; body: string; title?: string; text?: string };

/** Polite HTTP: one request at a time per host with a delay, robots.txt respected, size and time limits. */
export class Fetcher {
  private lastHit = new Map<string, number>();
  private robots = new Map<string, Promise<string[]>>();
  constructor(private cfg: Config['politeness']) {}

  private async waitHost(host: string, delay = this.cfg.perHostDelayMs) {
    const last = this.lastHit.get(host) ?? 0;
    const wait = last + delay - Date.now();
    if (wait > 0) await sleep(wait);
    this.lastHit.set(host, Date.now());
  }

  /** Disallow rules for our user agent (or *) from robots.txt. Missing robots.txt = everything allowed. */
  private disallows(origin: string): Promise<string[]> {
    let p = this.robots.get(origin);
    if (!p) {
      p = (async () => {
        try {
          const r = await this.raw(`${origin}/robots.txt`, 'text/plain');
          if (r.status >= 400) return [];
          return parseRobots(r.body, 'OpenatureResearchBot');
        } catch { return []; }
      })();
      this.robots.set(origin, p);
    }
    return p;
  }

  async allowed(url: string): Promise<boolean> {
    const u = new URL(url);
    const rules = await this.disallows(u.origin);
    const path = u.pathname + u.search;
    return !rules.some((r) => r && path.startsWith(r));
  }

  private async raw(url: string, accept: string, init: RequestInit = {}): Promise<Page> {
    const host = new URL(url).host;
    await this.waitHost(host);
    const res = await fetch(url, {
      ...init,
      redirect: 'follow',
      signal: AbortSignal.timeout(this.cfg.fetchTimeoutMs),
      headers: { 'User-Agent': this.cfg.userAgent, Accept: accept, 'Accept-Language': 'en;q=1, *;q=0.5', ...(init.headers ?? {}) },
    });
    const reader = res.body?.getReader();
    let size = 0; const chunks: Uint8Array[] = [];
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length; chunks.push(value);
        if (size > this.cfg.maxBytes) { await reader.cancel(); break; }
      }
    }
    const body = new TextDecoder().decode(Buffer.concat(chunks));
    return { url, finalUrl: res.url || url, status: res.status, contentType: res.headers.get('content-type') ?? '', body };
  }

  /** GET a page if robots.txt allows it. Returns null when disallowed or on network error. */
  async get(url: string, accept = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5', init?: RequestInit): Promise<Page | null> {
    try {
      if (!(await this.allowed(url))) return null;
      const p = await this.raw(url, accept, init);
      if (/html/.test(p.contentType) || /^\s*</.test(p.body)) {
        p.title = htmlTitle(p.body);
        p.text = htmlToText(p.body);
      } else p.text = p.body;
      return p;
    } catch { return null; }
  }

  /** JSON APIs (Wikipedia, Nominatim): still rate limited, robots not applicable to documented APIs. */
  async json<T = any>(url: string, init?: RequestInit): Promise<T | null> {
    try {
      const p = await this.raw(url, 'application/json', init);
      return p.status < 400 ? (JSON.parse(p.body) as T) : null;
    } catch { return null; }
  }

  /** Cheap liveness check of a source URL (HEAD, then GET). */
  async alive(url: string): Promise<number> {
    try {
      const host = new URL(url).host;
      await this.waitHost(host, 1000);
      let r = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(this.cfg.fetchTimeoutMs), headers: { 'User-Agent': this.cfg.userAgent } });
      if (r.status === 405 || r.status === 403 || r.status === 400) {
        r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(this.cfg.fetchTimeoutMs), headers: { 'User-Agent': this.cfg.userAgent } });
        await r.body?.cancel();
      }
      return r.status;
    } catch { return 0; }
  }
}

export function parseRobots(txt: string, agent: string): string[] {
  const groups: { agents: string[]; dis: string[] }[] = [];
  let cur: { agents: string[]; dis: string[] } | null = null;
  let lastWasAgent = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase(), val = m[2].trim();
    if (key === 'user-agent') {
      if (!cur || !lastWasAgent) { cur = { agents: [], dis: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase()); lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && key === 'disallow' && val) cur.dis.push(val.replace(/\*.*$/, ''));
    }
  }
  const mine = groups.filter((g) => g.agents.some((a) => a !== '*' && agent.toLowerCase().includes(a)));
  const chosen = mine.length ? mine : groups.filter((g) => g.agents.includes('*'));
  return chosen.flatMap((g) => g.dis);
}

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENT[e.toLowerCase()] ?? m;
  });
}

export function htmlTitle(html: string): string | undefined {
  const og = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i);
  const t = og?.[1] ?? html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  return t ? decodeEntities(t.replace(/\s+/g, ' ').trim()) : undefined;
}

export function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style|noscript|svg|nav|footer|form|iframe)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr)[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  ).replace(/[ \t\f\v]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}

/** Absolute links on a page with their anchor text. */
export function htmlLinks(html: string, base: string): { url: string; text: string }[] {
  const out: { url: string; text: string }[] = [];
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    try { out.push({ url: new URL(decodeEntities(m[1]), base).toString(), text: htmlToText(m[2]).slice(0, 120) }); } catch {}
  }
  return out;
}
