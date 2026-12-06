export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function slugify(s: string): string {
  return s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

/** host + path, lower-case, without scheme, www. and trailing slash: used to compare URLs. */
export function normUrl(u: string): string {
  try {
    const x = new URL(u);
    return (x.hostname.replace(/^www\./, '') + x.pathname.replace(/\/+$/, '')).toLowerCase();
  } catch { return u.toLowerCase(); }
}

export function hostOf(u: string): string {
  try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; }
}

export function words(s: string): number { return s.trim().split(/\s+/).filter(Boolean).length; }

/** Cut a quote to at most `max` words (quotes must stay short). */
export function shortQuote(s: string | undefined | null, max = 29): string | null {
  if (!s) return null;
  const w = s.replace(/\s+/g, ' ').trim().split(' ');
  return w.length <= max ? w.join(' ') : w.slice(0, max).join(' ') + '…';
}

/** Pick ISO week key like 2026-W49 (articles per week). */
export function isoWeek(d = new Date()): string {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  const wk = Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return `${y}-W${String(wk).padStart(2, '0')}`;
}

/** Deterministic rotation: pick `n` items starting at an offset derived from a seed (run date). */
export function rotate<T>(items: T[], n: number, seed: number): T[] {
  if (!items.length) return [];
  const out: T[] = [];
  for (let i = 0; i < Math.min(n, items.length); i++) out.push(items[(seed + i * 7) % items.length]);
  return [...new Set(out)];
}

/** Extract the first JSON object/array from a model reply (models often wrap JSON in prose or code fences). */
export function parseJsonLoose<T = unknown>(text: string): T | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1] : text;
  const start = body.search(/[\[{]/);
  if (start < 0) return null;
  const open = body[start], close = open === '{' ? '}' : ']';
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < body.length; i++) {
    const c = body[i];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === open) depth++;
    else if (c === close && --depth === 0) {
      try { return JSON.parse(body.slice(start, i + 1)) as T; } catch { return null; }
    }
  }
  return null;
}
