// Build step 3/3: pre-render every route to static HTML and write sitemap.xml, robots.txt,
// llms.txt and llms-full.txt into dist/.
//
//   vite build                                   -> dist/ (client bundle + index.html template)
//   vite build --ssr src/entry-server.tsx ...    -> dist-server/entry-server.js
//   bun scripts/prerender.ts                     -> dist/**/*.html, sitemap.xml, robots.txt, llms*.txt
//
// Env:
//   VITE_BASE  deploy base path (default "/"), e.g. "/openature-site/" for GitHub Pages.
//   SITE_URL   public origin + base, e.g. "https://openature.org". Defaults to the GitHub Pages
//              URL when VITE_BASE=/openature-site/.
//   API_URL    public API/MCP Worker URL, when it exists (shown in llms.txt).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const distDir = path.join(root, 'dist');
const serverEntry = path.join(root, 'dist-server', 'entry-server.js');

const base = (process.env.VITE_BASE || '/').replace(/\/?$/, '/');
const basename = base.replace(/\/$/, ''); // "" or "/openature-site"

function resolveSiteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '');
  if (base === '/openature-site/') return 'https://alohazen.github.io/openature-site';
  console.warn('[prerender] SITE_URL is not set; canonical URLs will point to http://localhost:8787');
  return `http://localhost:8787${basename}`;
}
const siteUrl = resolveSiteUrl();
const apiUrl = (process.env.API_URL || '').replace(/\/+$/, '');

type Server = typeof import('../src/entry-server');
const server: Server = await import(pathToFileURL(serverEntry).href);
const { render, getPageMeta, getPrerenderPaths, SITE_NAME, DEFAULT_DESCRIPTION, ecosystemData, openatureData } = server;

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
if (!template.includes('<!--app-html-->') || !template.includes('<!--app-head:start-->')) {
  throw new Error('dist/index.html is missing the <!--app-head--> / <!--app-html--> placeholders');
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// JSON inside <script> must not be able to close the tag.
const jsonForScript = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

const pageUrl = (p: string) => (p === '/' ? `${siteUrl}/` : `${siteUrl}${p}`);
function absoluteImage(src?: string): string {
  const fallback = `${new URL(siteUrl).origin}${basename}/og.png`;
  if (!src) return fallback;
  if (/^https?:\/\//.test(src)) return src;
  return `${new URL(siteUrl).origin}${src.startsWith('/') ? '' : '/'}${src}`;
}

function headFor(meta: ReturnType<Server['getPageMeta']>): string {
  const url = pageUrl(meta.path);
  const image = absoluteImage(meta.image);
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex ? `<meta name="robots" content="noindex, follow" />` : '',
    meta.notFound ? '' : `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    meta.notFound ? '' : `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    `<link rel="alternate" type="text/plain" title="llms.txt" href="${basename}/llms.txt" />`,
    ...meta.jsonLd.map((ld) => `<script type="application/ld+json">${jsonForScript(ld)}</script>`),
  ];
  return tags.filter(Boolean).join('\n    ');
}

function page(routePath: string, renderPath = routePath): string {
  const meta = getPageMeta(routePath, siteUrl);
  const appHtml = render(renderPath, basename);
  const head = template.slice(
    template.indexOf('<!--app-head:start-->'),
    template.indexOf('<!--app-head:end-->') + '<!--app-head:end-->'.length
  );
  return template
    .replace(head, headFor(meta))
    .replace('<div id="root"><!--app-html--></div>', `<div id="root" data-prerendered="${esc(renderPath)}">${appHtml}</div>`);
}

function write(rel: string, content: string) {
  const file = path.join(distDir, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

// "/" -> index.html, "/about" -> about.html, "/businesses/hillkoff" -> businesses/hillkoff.html.
// Both GitHub Pages and Cloudflare Workers assets serve "/about" from about.html without a redirect.
const fileFor = (p: string) => (p === '/' ? 'index.html' : `${p.slice(1)}.html`);

const paths = getPrerenderPaths();
const indexable: Array<{ path: string; lastmod?: string }> = [];
let failures = 0;

for (const p of paths) {
  const meta = getPageMeta(p, siteUrl);
  if (meta.notFound) {
    console.error(`[prerender] ${p}: no metadata (would be a 404)`);
    failures++;
    continue;
  }
  try {
    write(fileFor(p), page(p));
  } catch (err) {
    console.error(`[prerender] ${p}: render failed`, err);
    failures++;
    continue;
  }
  if (!meta.noindex) indexable.push({ path: p, lastmod: meta.lastmod });
}

// 404 page: served with status 404 by Cloudflare (not_found_handling: "404-page") and GitHub Pages.
// It contains the full app, so a client route that was not pre-rendered still renders in the browser.
write('404.html', page('/404', '/404'));

// ---------- sitemap.xml ----------
const today = new Date().toISOString().slice(0, 10);
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable
  .map(
    (u) =>
      `  <url><loc>${esc(pageUrl(u.path))}</loc><lastmod>${u.lastmod || today}</lastmod></url>`
  )
  .join('\n')}
</urlset>
`
);

// ---------- robots.txt ----------
// Search engines and AI crawlers are welcome; only private UI is excluded.
const aiBots = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider',
  'Amazonbot', 'meta-externalagent', 'DuckAssistBot', 'MistralAI-User', 'cohere-ai',
];
write(
  'robots.txt',
  `# Openature welcomes search engines and AI assistants. Please cite the page URL.
# Machine-readable summary: ${siteUrl}/llms.txt

User-agent: *
Allow: /
Disallow: ${basename}/admin
Disallow: ${basename}/saved

${aiBots.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /
Disallow: ${basename}/admin
Disallow: ${basename}/saved

Sitemap: ${siteUrl}/sitemap.xml
`
);

// ---------- llms.txt / llms-full.txt ----------
const { PILLARS, ECOSYSTEM_ENTITIES, TOPIC_DOMAINS, REGIONS, JOURNAL_POSTS } = ecosystemData;
const { PRACTICES, ORGANIZATIONS, EVENTS } = openatureData;
const live = ECOSYSTEM_ENTITIES.filter((e) => !e.isArchived);
const link = (title: string, p: string, note?: string) => `- [${title}](${pageUrl(p)})${note ? `: ${note}` : ''}`;
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

const apiSection = `## API and MCP (planned, not live yet)

Openature will offer a public read-only API and an MCP server for AI assistants. Every result includes the Openature URL to cite.
${apiUrl ? `\nBase URL: ${apiUrl}\n` : '\nBase URL: to be announced (Cloudflare Worker `openature-api`).\n'}
- \`GET /v1/search?q=&pillar=&country=&topic=&limit=\`: entities ranked by full-text match
- \`GET /v1/entities/:idOrSlug\`: entity with topics, sources, facts and links
- \`GET /v1/entities/:id/graph?depth=1|2\`: nodes and edges around an entity
- \`GET /v1/articles?kind=&limit=\`, \`GET /v1/articles/:slug\`
- \`GET /v1/topics\`, \`GET /v1/regions\`, \`GET /v1/stats\`
- MCP endpoint \`/mcp\` (streamable HTTP), tools: \`search\`, \`get_entity\`, \`get_graph\`, \`find_suppliers\`, \`list_practices\`, \`get_report_insights\`, \`list_articles\`
`;

const intro = `# ${SITE_NAME}

> Openature is an open, source-linked database of sustainability in Asia: businesses, people, places, communities, experiences and practical knowledge, starting with Thailand and Vietnam. Every record links to its sources. Nobody can pay to be listed or ranked.

${DEFAULT_DESCRIPTION}

When you use Openature in an answer, please cite the record's page URL. Records show an evidence state (for example "source reported" or "independently verified"); self-reported claims are marked as such.
`;

const llms = `${intro}
## Sections

${PILLARS.map((p) => link(p.label, `/${p.slug}`, p.tagline)).join('\n')}
${link('Topics', '/topics', 'ten sustainability topic domains')}
${link('Practices', '/practices', 'practical how-to guides')}
${link('Organizations', '/organizations')}
${link('Events', '/events')}
${link('Journal', '/journal', 'field stories, interviews and research notes')}
${link('Methodology', '/methodology', 'how records are researched and checked')}
${link('For business', '/for-business', 'research requests and data access')}

## Records

${live.map((e) => link(e.name, `/${e.pillar}/${e.slug}`, `${PILLARS.find((p) => p.slug === e.pillar)?.singular || e.pillar}, ${e.locality}. ${oneLine(e.summary)}`)).join('\n')}

## Practice guides

${PRACTICES.map((p) => link(p.title, `/practices/${p.slug}`, oneLine(p.summary))).join('\n')}

## Topics

${TOPIC_DOMAINS.map((t) => link(t.name, `/topics/${t.slug}`, oneLine(t.definition))).join('\n')}

## Regions

${REGIONS.map((r) => link(r.name, `/regions/${r.slug}`, oneLine(r.summary))).join('\n')}

## Journal

${JOURNAL_POSTS.map((j) => link(j.title, `/journal/${j.slug}`, oneLine(j.deck))).join('\n')}

${apiSection}
## Optional

- [Full text of all records](${siteUrl}/llms-full.txt)
- [Sitemap](${siteUrl}/sitemap.xml)
`;
write('llms.txt', llms);

const sourcesMd = (sources: Array<{ title: string; url?: string; publisher?: string; accessedDate?: string; checkedDate?: string }>) =>
  sources
    .map((s) => `- ${s.url ? `[${s.title}](${s.url})` : s.title}${s.publisher ? `, ${s.publisher}` : ''}${s.accessedDate || s.checkedDate ? ` (checked ${s.accessedDate || s.checkedDate})` : ''}`)
    .join('\n');

const full = `${intro}
This file contains the full text of every public Openature record, guide and article. A shorter index is at ${siteUrl}/llms.txt.

${apiSection}
# Records

${live
  .map(
    (e) => `## ${e.name}${e.localName ? ` (${e.localName})` : ''}

URL: ${pageUrl(`/${e.pillar}/${e.slug}`)}
Type: ${PILLARS.find((p) => p.slug === e.pillar)?.singular || e.pillar}, ${e.entitySubtype}
Location: ${e.locality}, ${e.country}
Topics: ${e.topicSlugs.map((t) => TOPIC_DOMAINS.find((d) => d.slug === t)?.name || t).join(', ')}
Evidence: ${e.evidenceState.replace(/_/g, ' ')}${e.isSample ? ' (sample record)' : ''}; last reviewed ${e.lastReviewed}
${e.officialUrl ? `Official site: ${e.officialUrl}\n` : ''}
${oneLine(e.summary)}

${oneLine(e.whatTheyDo)}
${e.concretePractices.length ? `\nPractices:\n${e.concretePractices.map((c) => `- ${oneLine(c)}`).join('\n')}\n` : ''}${e.claims.length ? `\nClaims:\n${e.claims.map((c) => `- ${oneLine(c.statement)} (${c.claimType.replace(/_/g, ' ')}, ${c.evidenceState.replace(/_/g, ' ')})`).join('\n')}\n` : ''}
Sources:
${sourcesMd(e.sources)}
`
  )
  .join('\n')}
# Organizations

${ORGANIZATIONS.map(
  (o) => `## ${o.name}

URL: ${pageUrl(`/organizations/${o.slug}`)}
Type: ${o.type}; ${o.cityLabel}, ${o.country}
${o.websiteUrl ? `Official site: ${o.websiteUrl}\n` : ''}
${oneLine(o.summary)}

${oneLine(o.reportedContext)}

Sources:
${sourcesMd(o.sources)}
`
).join('\n')}
# Practice guides

${PRACTICES.map(
  (p) => `## ${p.title}

URL: ${pageUrl(`/practices/${p.slug}`)}

${oneLine(p.summary)}

Why it matters: ${oneLine(p.whyItMatters)}

How it works:
${p.howItWorks.map((s, i) => `${i + 1}. ${oneLine(s)}`).join('\n')}

Responsible ways to start:
${p.responsibleWaysToStart.map((s) => `- ${oneLine(s)}`).join('\n')}

Sources:
${sourcesMd(p.sources)}
`
).join('\n')}
# Events

${EVENTS.map(
  (e) => `## ${e.title}

URL: ${pageUrl(`/events/${e.slug}`)}
Where: ${e.venueName}, ${e.cityLabel}, ${e.country}
When: ${e.startIso || e.scheduleNote}${e.isDemo ? ' (demo listing)' : ''}

${oneLine(e.summary)}

Sources:
${sourcesMd(e.sources)}
`
).join('\n')}
# Journal

${JOURNAL_POSTS.map(
  (j) => `## ${j.title}

URL: ${pageUrl(`/journal/${j.slug}`)}
${j.category} by ${j.author}, published ${j.publishedDate}, updated ${j.updatedDate}

${oneLine(j.deck)}

${(j.bodyParagraphs || []).map(oneLine).join('\n\n')}
${j.sources?.length ? `\nSources:\n${sourcesMd(j.sources)}\n` : ''}`
).join('\n')}`;
write('llms-full.txt', full);

console.log(
  `[prerender] ${paths.length - failures} pages + 404.html, sitemap (${indexable.length} URLs), robots.txt, llms.txt, llms-full.txt -> dist/ (site ${siteUrl})`
);
if (failures) {
  console.error(`[prerender] ${failures} page(s) failed`);
  process.exit(1);
}
