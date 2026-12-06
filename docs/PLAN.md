# Openature: plan (draft, 6 Dec 2026)

## How the pieces fit

```
          twice a week                 no human review               every visitor / agent
VPS research agent  ──▶  Automatic quality checks  ──▶  Database  ──▶  Website (explorers)
 (Hermes, free models)                                         │        ──▶  MCP server (AI agents)
                                                               │        ──▶  API (businesses, paid)
                                                               └──▶  SEO articles + GEO files
```

## 1. Database (the real asset)

- **Where:** Cloudflare D1 (SQLite at the edge). Free tier, fast everywhere, same account as the old Openature version. The VPS does not have to stay online for the site to work.
- **Tables:** `entities` (business, organisation, place, supplier, person), `events`, `practices` (how-to knowledge), `topics`, `regions`, `sources` (URL, date, quote), `report_facts` (insights extracted from company reports), `links` (supplier ↔ business, entity ↔ practice), `submissions` and `reviews`.
- **Search:** full-text search now, then meaning-based (vector) search with Cloudflare Vectorize when the catalog grows.
- **Existing data to import:** `site/src/data/*.ts` (current site records), the old repo's `data/catalog.ts`, and the Fieldbook XLSX research (4P's report, SX2026 Bangkok).

## 2. Research agent (autonomous, twice a week)

1. A scheduled job on the VPS (Mon and Thu) gives the Hermes agent a research brief: topics × regions, plus news and reports.
2. **Quick yes/no checks** with TypeSafe Jev 1.13 (`typesafe/jev-1.13`) through OpenRouter's Decisions API (alpha): typed yes/no, choice and score answers, about $0.042 per million input tokens and free output (roughly 4 cents per 1,000 candidates). A free chat model is the backup. These checks run before any slow work: Is it in Asia? Is it a real organisation? Is there a credible source? Is it already in the database? Only "yes" candidates go on.
3. Deep step: collect facts, sources and contacts into a draft record; extract key numbers from reports.
4. **Automatic quality checks instead of human review** (decided by Ivan, 6 Dec): a record is published automatically only if it has at least one working source link, passes the yes/no checks, and is not a duplicate. Records that fail stay in a private "needs more evidence" pile, and the agent retries them on its next run.
5. **Connections:** each new record is linked to related companies, people, places, suppliers, practices and topics (the `links` table), so the site grows into a connected map, not a list.
6. After each run, Jeison sends Ivan a Telegram summary: companies and places added, new connections, articles and guides published, with links. No action needed from Ivan.
7. **Undo:** every record keeps its source and run ID; Ivan can reply in Telegram ("remove X") or use /admin to hide anything.

## 3. SEO and GEO (being found by people and AI)

- **Pre-render pages** at build time. Today the site is a JavaScript app, so search engines and AI crawlers see an almost empty page. This is the biggest SEO/GEO fix.
- schema.org JSON-LD on every record (Organization, Place, Event, HowTo), `sitemap.xml`, `robots.txt` that welcomes AI crawlers, and `llms.txt` describing Openature and linking the MCP server.
- Two articles or how-to guides a week, written by the agent from new records and published automatically to the Journal; each must cite its database sources.
- A custom domain (for example openature.org) instead of github.io.

## 4. MCP server and API

- Cloudflare Worker exposing tools such as `search_places`, `get_entity`, `find_suppliers`, `list_practices` and `get_report_insights`.
- Free tier for agents (limited, always cites Openature); paid keys for businesses (bulk export, supplier matching, research requests).

## Do we need the VPS?

Not for the website or the database (Cloudflare hosts them). The VPS is useful as the **research worker**: it already runs Hermes, it's paid for, and it can run long jobs on a schedule. It can be replaced later by scheduled cloud agents if wanted.

## Order of work

1. ✅ Fix the blank live site (done 6 Dec).
2. Design the database schema and import existing data into D1.
3. Move the site to Cloudflare Pages + Worker API so the forms and /admin work; pre-render pages.
4. Research agent v1 (twice a week, yes/no checks, automatic publishing, Telegram summary).
5. MCP server + `llms.txt` + structured data.
6. SEO article pipeline, then business API and pricing.
