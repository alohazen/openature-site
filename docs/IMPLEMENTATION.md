# Openature: implementation plan (6 Dec 2026)

Goal: a live website that grows by itself. Twice a week a research agent finds sustainability businesses, people, places, communities and knowledge in Asia, checks them automatically, links them to what is already known, publishes them, writes guides and articles, and sends Ivan a Telegram summary. No human review step (Ivan's decision); everything stays easy to hide or undo.

See `PLAN.md` for the why, and `../db/schema.sql` for the database.

## Where things live

| Piece | Where | Code in this repo |
|---|---|---|
| Database | Cloudflare D1 `openature` (Ivan's Cloudflare account). Nightly SQL export kept on the VPS (`/home/gainclaude/claude-code/openature/backups`) | `db/` |
| Website | Cloudflare (Workers static assets), pre-rendered HTML for every page; GitHub Pages stays as a fallback until the switch | repo root (`src/`, `scripts/`) |
| API + MCP | One Cloudflare Worker `openature-api`: public read API, MCP server, private write API for the agent, form endpoints | `workers/api/` |
| Research agent | VPS, user `gainclaude`, cron Mon + Thu; Hermes ("Jeison") free models for research and writing, TypeSafe Jev 1.13 for yes/no checks, Telegram summary through the Hermes gateway | `agent/` |

## IDs and connections

- Every row has a permanent prefixed ID: `ent_`, `lnk_`, `src_`, `fct_`, `top_`, `reg_`, `art_`, `run_`, `cnd_`, `sub_` + a ULID (sortable by time). Generate with `db/ids.ts`.
- All nodes (businesses, people, places, communities, experiences, knowledge) are `entities`; every correlation is a typed row in `links` (supplies, works_at, member_of, partners_with, located_in...). Topics, regions, sources, facts and articles hang off entities by ID.
- Fast lookups: indexes on pillar, country, region, topic and both link directions; full-text search (FTS5) over names, aliases and descriptions; vector search (Cloudflare Vectorize) later.

## API contract (shared by all workstreams)

Public, read-only (no key, cached at the edge):
- `GET /v1/search?q=&pillar=&country=&topic=&limit=` → entities ranked by full-text match
- `GET /v1/entities/:idOrSlug` → entity + topics + sources + facts + links (both directions, with the other entity's id/name/pillar)
- `GET /v1/entities/:id/graph?depth=1|2` → nodes + edges around an entity
- `GET /v1/articles?kind=&limit=`, `GET /v1/articles/:slug`
- `GET /v1/topics`, `GET /v1/regions`, `GET /v1/stats`
- `POST /v1/forms/:kind` (newsletter, submission, correction, research_request) → `submissions`

Private, for the agent (header `Authorization: Bearer $AGENT_TOKEN`):
- `POST /v1/agent/runs` → `{ run_id }`; `PATCH /v1/agent/runs/:id` (finish, stats, summary)
- `POST /v1/agent/lookup` `{ names[], urls[] }` → existing matches (dedup before research)
- `POST /v1/agent/entities` (upsert by `dedup_key`, with aliases, topics, sources, facts) → `{ id, created }`
- `POST /v1/agent/links`, `POST /v1/agent/articles`, `POST /v1/agent/candidates`
- `POST /v1/agent/hide` `{ id }` (the "remove X" undo)

MCP (`/mcp`, streamable HTTP): tools `search`, `get_entity`, `get_graph`, `find_suppliers`, `list_practices`, `get_report_insights`, `list_articles`. Each result includes the Openature URL to cite.

## Workstreams

| # | Workstream | Depends on | Who |
|---|---|---|---|
| A | Database foundation: schema, IDs, import of existing data (site `src/data/*.ts`, old repo catalog, Fieldbook XLSX), local D1 | — | main session |
| B | Website on Cloudflare: Worker static assets, pre-rendering every route, sitemap, robots.txt, llms.txt, JSON-LD | — (reads `src/data` now, API later) | session |
| C | API + MCP Worker (contract above) | A's schema | session |
| D | Research agent on the VPS: brief → search → Jev checks → write via agent API → articles → Telegram summary; cron Mon/Thu | C's contract | session |
| E | Switch-over: site reads from the API/D1 export, forms and /admin on the Worker, custom domain | B, C | after B + C |

## Needs from Ivan

1. `npx wrangler login` once on the Mac (connects Cloudflare; until then everything runs locally).
2. A few dollars of OpenRouter credit for Jev before the first real research run.
3. Later: pick a domain.

## Rules for every workstream

- Branch per workstream, never push to `main` without Ivan's OK (main publishes the live site).
- No secrets in git: tokens go in `wrangler secret`, VPS env files (mode 600) or `.dev.vars` (ignored).
- Every published entity has at least one source; the agent never invents facts, quotes stay short.
- Nobody can pay to be listed or ranked.
