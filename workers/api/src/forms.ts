// POST /v1/forms/:kind -> submissions. Accepts the field names the current site forms send (server.ts).

import { newId } from '../../../db/ids';
import { type Env, HttpError, FORM_KINDS, bad, isHttpUrl, sha256Hex } from './lib';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT = 5; // submissions per IP ...
const RATE_WINDOW_MIN = 10; // ... per this many minutes
const MAX_BODY = 16_000;

type Fields = Record<string, unknown>;

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : typeof v === 'number' ? String(v) : '');

/** Validates one form; returns { email, entityRef, payload } or field errors. */
function validate(kind: (typeof FORM_KINDS)[number], b: Fields) {
  const errors: Record<string, string> = {};
  const payload: Fields = {};
  let email = '';
  let entityRef = '';
  const keep = (k: string, max: number) => {
    const v = text(b[k], max);
    if (v) payload[k] = v;
    return v;
  };
  switch (kind) {
    case 'newsletter': {
      email = text(b.email, 160).toLowerCase();
      if (!EMAIL.test(email)) errors.email = 'Please enter a valid email address.';
      const interest = text(b.interest, 40);
      payload.interest = ['public_digest', 'b2b_research', 'intelligence_waitlist', 'data_api_waitlist'].includes(interest) ? interest : 'public_digest';
      break;
    }
    case 'submission': {
      email = text(b.submitterEmail ?? b.email, 160).toLowerCase();
      const name = keep('name', 160);
      keep('kind', 40);
      keep('city', 100);
      keep('country', 100);
      keep('category', 80);
      const description = keep('description', 1500);
      const sourceUrl = keep('sourceUrl', 500);
      const join = keep('contactOrJoinUrl', 500);
      keep('proposedDate', 64);
      keep('timezone', 64);
      keep('accessNotes', 600);
      keep('submitterName', 120);
      if (name.length < 3) errors.name = 'Please enter the initiative or organization name (at least 3 characters).';
      if (description.length < 20) errors.description = 'Please describe what happens and why it matters (at least 20 characters).';
      if (!isHttpUrl(sourceUrl)) errors.sourceUrl = 'Please provide a valid source URL starting with https:// or http://.';
      if (join && !isHttpUrl(join)) errors.contactOrJoinUrl = 'Contact link must be a valid https:// or http:// URL.';
      if (!EMAIL.test(email)) errors.submitterEmail = 'Please provide a valid email address.';
      if (!b.consentGiven) errors.consentGiven = 'Please confirm permission to review your submission.';
      break;
    }
    case 'correction': {
      email = text(b.reporterEmail ?? b.email, 160).toLowerCase();
      entityRef = text(b.entity_id ?? b.entitySlug, 160);
      keep('entityType', 60);
      keep('entitySlug', 160);
      keep('entityTitle', 200);
      const message = keep('message', 1200);
      const sourceUrl = keep('sourceUrl', 500);
      if (!entityRef) errors.entitySlug = 'Which record is this about?';
      if (message.length < 10) errors.message = 'Please describe the correction or update (at least 10 characters).';
      if (sourceUrl && !isHttpUrl(sourceUrl)) errors.sourceUrl = 'Optional source URL must start with https:// or http://.';
      if (email && !EMAIL.test(email)) errors.reporterEmail = 'Please enter a valid email address or leave it empty.';
      break;
    }
    case 'research_request': {
      email = text(b.workEmail ?? b.email, 160).toLowerCase();
      const org = keep('organization', 160);
      const region = keep('region', 120);
      const objective = keep('objective', 2000);
      const output = keep('desiredOutput', 200);
      keep('timeframe', 100);
      keep('budgetRange', 100);
      if (!EMAIL.test(email)) errors.workEmail = 'Enter a valid work email address.';
      if (org.length < 2) errors.organization = 'Enter your organization or company name.';
      if (!region) errors.region = 'Select or specify your target geography.';
      if (objective.length < 25) errors.objective = 'Describe your objective (at least 25 characters).';
      if (!output) errors.desiredOutput = 'Select a preferred deliverable format.';
      if (!b.consentGiven) errors.consentGiven = 'Confirm that Openature may review and respond to this inquiry.';
      break;
    }
  }
  return { errors, email, entityRef, payload };
}

export async function handleForm(env: Env, request: Request, kindParam: string) {
  const kind = kindParam.replace(/-/g, '_') as (typeof FORM_KINDS)[number];
  if (!(FORM_KINDS as readonly string[]).includes(kind)) throw new HttpError(404, 'unknown_form', `Form kinds: ${FORM_KINDS.join(', ')}`);

  const raw = await request.text();
  if (raw.length > MAX_BODY) throw new HttpError(413, 'too_large', 'Form is too large');
  let b: Fields;
  const type = request.headers.get('content-type') ?? '';
  try {
    b = type.includes('application/x-www-form-urlencoded') ? Object.fromEntries(new URLSearchParams(raw)) : JSON.parse(raw || '{}');
  } catch {
    throw bad('invalid_body', 'Send JSON or a urlencoded form');
  }
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw bad('invalid_body', 'Body must be an object');

  const db = env.DB;
  const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const ipHash = (await sha256Hex(`${env.IP_SALT ?? 'openature'}|${ip}`)).slice(0, 32);
  const since = new Date(Date.now() - RATE_WINDOW_MIN * 60_000).toISOString();
  const recent = await db.prepare(
    `SELECT count(*) AS n FROM submissions WHERE created_at > ? AND json_extract(payload, '$._meta.ip') = ?`,
  ).bind(since, ipHash).first<{ n: number }>();
  if ((recent?.n ?? 0) >= RATE_LIMIT) {
    throw new HttpError(429, 'rate_limited', `Too many submissions. Try again in ${RATE_WINDOW_MIN} minutes.`);
  }

  const { errors, email, entityRef, payload } = validate(kind, b);
  if (Object.keys(errors).length) throw new HttpError(400, 'validation_failed', 'Validation failed', { fields: errors });

  // Honeypot: real people never fill the hidden `company_website` field. Store as spam, answer as success.
  const spam = !!text(b.company_website, 10);

  if (kind === 'newsletter') {
    const dup = await db.prepare(
      `SELECT id FROM submissions WHERE kind = 'newsletter' AND email = ? AND json_extract(payload, '$.interest') = ? LIMIT 1`,
    ).bind(email, payload.interest).first<{ id: string }>();
    if (dup) return { id: dup.id, ok: true, message: 'Already subscribed.' };
  }

  let entityId: string | null = null;
  if (entityRef) {
    const e = await db.prepare(`SELECT id FROM entities WHERE id = ?1 OR slug = ?1`).bind(entityRef).first<{ id: string }>();
    entityId = e?.id ?? null;
  }
  const id = newId('sub');
  payload._meta = { ip: ipHash, ua: text(request.headers.get('user-agent'), 200) };
  await db.prepare(`INSERT INTO submissions (id, kind, entity_id, email, payload, status) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(id, kind, entityId, email || null, JSON.stringify(payload), spam ? 'spam' : 'new').run();
  return { id, ok: true, message: 'Received. Thank you.' };
}
