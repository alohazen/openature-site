import type { Config } from './config.ts';
import type { Decider, Decision, Question } from './jev.ts';
import { choice, score, yes } from './jev.ts';
import type { Lead, Pillar } from './types.ts';
import { PILLARS } from './types.ts';

const EVIDENCE_LEVELS = [
  '0: nothing shows this exists',
  '1: only a name, no context',
  '2: a passing mention',
  '3: a directory or map entry only',
  '4: a short description from one source',
  '5: a clear description from one credible source',
  '6: its own official website or a reputable article describes it clearly',
  '7: official source plus one independent source',
  '8: several independent credible sources agree',
  '9: well documented, with concrete facts and numbers',
  '10: extensively documented by independent, authoritative sources',
];

const PILLAR_CRITERIA: Record<Pillar, string> = {
  businesses: 'a company, social enterprise, shop, supplier or brand',
  people: 'an individual person (founder, researcher, activist, practitioner)',
  places: 'a physical place to visit: farm, park, reserve, eco-lodge, refill shop location, garden',
  communities: 'an NGO, cooperative, network, association, movement or community group',
  experiences: 'an event, festival, workshop, course, tour or retreat',
  knowledge: 'a report, study, guide, method or practice',
};

export type QuickResult = { pass: boolean; reason: string; pillar: Pillar | null; topic: string | null; evidence: number; checks: Record<string, unknown> };

export function leadState(l: Lead): string {
  return [
    `Name: ${l.name}`,
    l.country ? `Searched country: ${l.country}` : '',
    l.topic ? `Searched topic: ${l.topic}` : '',
    l.website ? `Website: ${l.website}` : '',
    l.url ? `Found at: ${l.url}` : '',
    `Found via: ${l.via}`,
    `Evidence text: ${l.snippet}`,
  ].filter(Boolean).join('\n');
}

/** Step 5: cheap typed checks before any slow work. */
export async function quickCheck(d: Decider, cfg: Config, lead: Lead, topicSlugs: string[]): Promise<QuickResult> {
  const topics = topicSlugs.slice(0, 40);
  const questions: Record<string, Question> = {
    in_asia: { type: 'noul', instructions: 'Is this based in, or about something located in, Asia (East, South-East, South or Central Asia)?' },
    real_entity: { type: 'noul', instructions: 'Is this one specific, real, named organisation, person, place, event or publication (not a general concept, a country, a list, a news topic or a news headline)?' },
    // A screening question on a short snippet: the final check asks again, with the full sources.
    sustainability: { type: 'noul', instructions: 'From this evidence, is it plausibly sustainability-related: is sustainability (environment, climate, circular economy, recycled or natural materials, conservation, regenerative farming, community development, social impact) part of what it does, or is it presented in a sustainability context such as a sustainability expo, an eco market or conservation news? Answer no for ordinary hotels, schools, universities, companies or people with no sustainability angle in the evidence.' },
    pillar: { type: 'choice', instructions: 'Which kind of record is this?', criteria: PILLAR_CRITERIA },
    topic: { type: 'choice', instructions: 'Which topic fits it best?', criteria: Object.fromEntries(topics.map((t) => [t, t.replace(/-/g, ' ')])) },
    evidence: { type: 'score', instructions: 'How well does the available evidence document that it exists and what it does?', criteria: EVIDENCE_LEVELS },
  };
  const r = await d.decide(leadState(lead), questions);
  if (!r) return { pass: false, reason: 'checks unavailable', pillar: null, topic: null, evidence: 0, checks: {} };
  const t = cfg.thresholds;
  const vals = { in_asia: yes(r, 'in_asia'), real_entity: yes(r, 'real_entity'), sustainability: yes(r, 'sustainability'), evidence: score(r, 'evidence') };
  const pillar = choice(r, 'pillar') as Pillar | null;
  const topic = choice(r, 'topic');
  const checks = { ...vals, pillar, topic, via: r.via };
  const fails: string[] = [];
  if (vals.in_asia < t.inAsia) fails.push('not in Asia');
  if (vals.real_entity < t.realEntity) fails.push('not a specific real entity');
  if (vals.sustainability < t.sustainability) fails.push('not sustainability-related');
  if (!pillar || !PILLARS.includes(pillar)) fails.push('no pillar');
  if (vals.evidence < t.evidenceToResearch) fails.push(`weak evidence (${vals.evidence.toFixed(1)})`);
  return { pass: !fails.length, reason: fails.join('; ') || 'passed quick checks', pillar: pillar && PILLARS.includes(pillar) ? pillar : null, topic, evidence: vals.evidence, checks };
}

export type FinalResult = { publish: boolean; reason: string; evidence: number; confidence: number; checks: Record<string, unknown> };

/** After extraction: is the written record supported by the fetched sources, and are they credible? */
export async function finalCheck(d: Decider, cfg: Config, recordText: string, sourcesText: string): Promise<FinalResult> {
  const questions: Record<string, Question> = {
    supported: { type: 'noul', instructions: 'Is every statement in the RECORD supported by the SOURCES text (nothing invented or exaggerated)?' },
    credible_source: { type: 'noul', instructions: 'Is at least one of the SOURCES credible for this record (the official website, a reputable news outlet, an NGO, government, academic or Wikipedia page), rather than spam, an ad or an unrelated page?' },
    in_asia: { type: 'noul', instructions: 'Do the SOURCES show that it is based in or located in Asia?' },
    sustainability: { type: 'noul', instructions: 'Do the SOURCES show that sustainability is a real part of what it does or what it is about (for example natural or recycled materials, waste reduction, conservation, renewable energy, regenerative farming, community development)?' },
    evidence: { type: 'score', instructions: 'How well do the SOURCES document that it exists and what it does?', criteria: EVIDENCE_LEVELS },
  };
  const r: Decision | null = await d.decide(`RECORD:\n${recordText}\n\nSOURCES:\n${sourcesText}`.slice(0, 24000), questions);
  if (!r) return { publish: false, reason: 'checks unavailable', evidence: 0, confidence: 0, checks: {} };
  const t = cfg.thresholds;
  const v = { supported: yes(r, 'supported'), credible_source: yes(r, 'credible_source'), in_asia: yes(r, 'in_asia'), sustainability: yes(r, 'sustainability'), evidence: score(r, 'evidence') };
  const fails: string[] = [];
  if (v.supported < t.publishConfidence) fails.push(`not fully supported by sources (${v.supported.toFixed(2)})`);
  if (v.credible_source < t.credibleSource) fails.push('no credible source');
  if (v.in_asia < t.inAsia) fails.push('Asia not confirmed');
  if (v.sustainability < t.sustainability) fails.push('sustainability not shown in sources');
  if (v.evidence < t.evidenceToPublish) fails.push(`evidence ${v.evidence.toFixed(1)} < ${t.evidenceToPublish}`);
  const confidence = Math.round(Math.min(v.supported, v.credible_source, v.in_asia) * 100) / 100;
  return { publish: !fails.length, reason: fails.join('; ') || 'passed', evidence: v.evidence, confidence, checks: { ...v, via: r.via } };
}
