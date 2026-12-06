// Permanent, time-sortable IDs: <prefix>_<ULID>. See db/schema.sql for prefixes.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export type IdPrefix = 'ent' | 'lnk' | 'src' | 'fct' | 'top' | 'reg' | 'art' | 'run' | 'cnd' | 'sub';

export function ulid(now = Date.now()): string {
  let time = '';
  for (let i = 0, t = now; i < 10; i++, t = Math.floor(t / 32)) time = ALPHABET[t % 32] + time;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let rand = '';
  for (let i = 0; i < 16; i++) rand += ALPHABET[bytes[i] % 32];
  return time + rand;
}

export const newId = (prefix: IdPrefix, now?: number) => `${prefix}_${ulid(now)}`;

/** Normalised key used to stop duplicate entities: lower-case name without punctuation or legal suffixes + country slug. */
export function dedupKey(name: string, countrySlug: string): string {
  const base = name
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\b(co|company|ltd|limited|inc|llc|pte|plc|corp|corporation|jsc|tbk|pt|sdn bhd|bhd)\b\.?/g, '')
    .replace(/[^a-z0-9฀-๿぀-ヿ一-鿿]+/g, ' ')
    .trim().replace(/\s+/g, '-');
  return `${base}|${countrySlug}`;
}
