# openature-api

One Cloudflare Worker for the public read API, the MCP server, form endpoints and the private write API the research agent uses. It is bound to the D1 database `openature`; the schema is `../../db/schema.sql`, applied as `migrations/0001_init.sql`. Dependencies: `hono` only. The bundle is about 35 KiB gzipped and runs on the free plan.

## Run locally

```bash
cd workers/api
npm install
printf 'AGENT_TOKEN=local-dev-token\nIP_SALT=local\n' > .dev.vars   # ignored by git
npm run db:migrate:local      # applies migrations/ to the local D1
npm run db:seed:local         # optional: small test data set
npm run dev                   # http://localhost:8787
npm test                      # vitest inside the Workers runtime (own isolated D1)
npm run smoke:mcp             # the official MCP SDK client against the running dev server
```

If `db/schema.sql` changes, add a new numbered migration (only additive changes) and keep `0001_init.sql` identical to the first version. `npm run check:schema` checks that the two files match while there is only one migration.

## Public endpoints (no key, CORS `*`, cached at the edge)

Every record includes a `url` on the public site (`SITE_URL`). Use that URL to cite a record. Only `published` rows are returned.

| Method and path | Notes |
|---|---|
| `GET /v1/search?q=&pillar=&country=&topic=&limit=&offset=` | FTS5 with bm25 ranking (name > alias/local name > summary > description). Every word must match; the last word also matches as a prefix. If nothing matches all words, it falls back to any word (`match: "any_word"`). `country` takes a slug or ISO code. `topic` includes sub-topics. Without `q` it lists featured and newest records. |
| `GET /v1/entities/:idOrSlug` | Entity, aliases, topics, sources (with quotes), facts and `links` in both directions (`direction: out/in`, with the other entity's id, name, pillar and url). Old slugs (`entity_aliases` kind `slug`) also resolve. |
| `GET /v1/entities/:idOrSlug/graph?depth=1\|2` | `nodes` (with `depth`) and `edges`. Capped at 150 nodes (`truncated: true` when the cap is hit). |
| `GET /v1/articles?kind=&topic=&q=&limit=&offset=` | `kind` is `article`, `guide` or `report_digest`. |
| `GET /v1/articles/:slug` | Includes `body_md`, linked entities, topics and sources. |
| `GET /v1/topics` | With `entity_count`. |
| `GET /v1/regions?kind=` | With `entity_count`. `kind` is `continent`, `country`, `province`, `city` or `area`. |
| `GET /v1/stats` | Counts by pillar, links, sources, facts, articles, countries, `last_updated`, `last_run`. |
| `POST /v1/forms/:kind` | `newsletter`, `submission`, `correction`, `research_request` (also `research-request`). Accepts the field names the current site forms send (`email`, `submitterEmail`, `workEmail`, `entitySlug`...). Validation errors return `400 { error: { code: "validation_failed", fields } }`. Limit: 5 per IP per 10 minutes (salted IP hash in `payload._meta`). A hidden honeypot field `company_website` marks a row as `spam`. A repeated newsletter signup returns the existing id. |

Errors always look like `{ "error": { "code", "message" } }`.

Edge cache: with `EDGE_CACHE=on`, public GETs go through the Workers Cache API with `Cache-Control: public, max-age=60, s-maxage=300`. The Cache API only takes effect on a custom domain, not on `*.workers.dev`. Agent writes appear in the API within about 5 minutes.

## MCP server: `/mcp`

Streamable HTTP, stateless. Clients POST JSON-RPC and get plain JSON back. There is no session id and no SSE stream, so `GET /mcp` returns 405, which the spec allows. Supported protocol versions: 2025-11-25, 2025-06-18, 2025-03-26 and 2024-11-05.

Tools: `search`, `get_entity`, `get_graph`, `find_suppliers`, `list_practices`, `get_report_insights`, `list_articles`. Each result is returned twice: as `structuredContent` and as JSON text. Every record in it has a `url` to cite.

To try it, add `https://<worker>/mcp` as a remote MCP server in Claude, or run `npx @modelcontextprotocol/inspector`.

The MCP server is written by hand (about 200 lines) instead of using `@modelcontextprotocol/sdk` or `agents`:
- `agents` (`McpAgent`) needs Durable Objects.
- The SDK server adds zod and ajv, and ajv compiles schemas with `new Function`, which Workers block.

The official SDK client is used in `scripts/mcp-smoke.mjs` to check compatibility.

## Private agent API

Every call needs the header `Authorization: Bearer $AGENT_TOKEN`. Without it the API returns 401. If the secret is not set, it returns 503. Every write is idempotent: repeating a call updates the same row and never adds a second one. Hidden records stay hidden on upsert; only `/unhide` brings them back.

A typical research run:

```bash
API=https://<worker>; H='-H "Authorization: Bearer $AGENT_TOKEN" -H "Content-Type: application/json"'

# 1. start a run
curl -X POST $API/v1/agent/runs $H -d '{"kind":"research","brief":{"topics":["solar-energy"],"regions":["thailand"]}}'
# -> {"run_id":"run_..."}

# 2. dedup before researching: names (+ optional country) and URLs
curl -X POST $API/v1/agent/lookup $H -d '{"names":["Chiang Mai Solar Coop"],"urls":["https://cmsolarcoop.example"],"dedup_keys":["chiang-mai-solar-cooperative|thailand"],"country":"TH"}'
# -> {"matches":[{"query","matched_on":"dedup_key|alias|name|url","id","name","slug","pillar","country","website","status","url"}],
#     "names":[{"query","matches":[{"match":"dedup_key|alias|name","entity":{...}}]}],
#     "urls":[{"query","domain","matches":[{"match":"source_url|website|domain","entity":{...}}]}],
#     "dedup_keys":[{"query","matches":[...]}]}
# `matches` is the flat list; the other three group the same matches by input.
# URLs compare by host + path (http/https, www and a trailing slash are ignored). A website domain also matches.
# Matches include hidden entities (status shows it), so they are not researched again.

# 3. track candidates (working memory). Upsert by id, or by name + url. "attempt": true adds 1 to attempts; "attempts": n sets it.
curl -X POST $API/v1/agent/candidates $H -d '{"run_id":"run_...","name":"...","url":"...","country":"TH","checks":{"in_asia":true},"score":0.8,"status":"new","attempt":true}'
#   batch: {"candidates":[...]} (max 100)
#   GET /v1/agent/candidates?status=held&max_attempts=3&limit=50 -> {"candidates":[rows with payload/checks parsed]} (attempts < max_attempts)

# 4. publish an entity (upsert)
curl -X POST $API/v1/agent/entities $H -d '{
  "run_id":"run_...", "name":"Chiang Mai Solar Cooperative", "pillar":"businesses", "subtype":"Solar Installer",
  "country":"TH", "region":"chiang-mai", "summary":"...", "description":"...", "website":"https://...",
  "lat":18.79, "lng":98.98, "attrs":{}, "evidence":"source_reported", "confidence":0.82, "status":"published",
  "aliases":["CM Solar Coop"], "topics":["solar-energy"],
  "sources":[{"url":"https://...","title":"...","publisher":"...","kind":"news","published_at":"2026-05-01","quote":"under 30 words"}],
  "facts":[{"key":"solar_capacity","value":"850","unit":"kWp","year":2025,"source_url":"https://..."}]
}'
# -> {"id":"ent_...","slug":"...","created":true|false,"matched_by":null|"id"|"dedup_key"|"alias"|"domain","status","url","warnings"?}
#   batch: {"entities":[...]} -> {"results":[...]}
```

How `/v1/agent/entities` works:
- **Matching**, in order: `id`, then the dedup key of the name and every alias (`db/ids.ts dedupKey(name, countrySlug)`; `global` when there is no country), then a name alias in the same pillar and country, then the website domain. Domains of shared platforms such as facebook.com or linktr.ee are not used for matching.
- **New entities** need at least one source (`400 source_required`). The country must already exist (`400 unknown_country`; see `GET /v1/regions?kind=country`). Unknown topics or regions are skipped and reported in `warnings`.
- **Updates** change only the fields that were sent. `attrs` is merged into the existing value. Sources, aliases, topics and facts are added; an identical fact (same key, value and year) is not added twice. A name is only changed when the match was by `id` or dedup key, and the old name is kept as an alias. Otherwise the new name is added as an alias.
- **Batches**: in `{entities|links|candidates: [...]}` a top-level `run_id` applies to every item without one.
- **Other fields**: `slug` is only set on creation. The website's domain is stored as a `domain` alias. Quotes are cut to 30 words.

The other write endpoints:

```bash
# links (upsert on from + to + relation; partners_with and related_to are treated as the same link in both directions)
curl -X POST $API/v1/agent/links $H -d '{"from":"ent_... or slug","to":"...","relation":"supplies","note":"one line of evidence","source_url":"https://...","confidence":0.7,"run_id":"run_..."}'
#   from/to also accept from_id/to_id. documented defaults to 1 when a source is given, otherwise 0 (suggested).
#   Batch: {"run_id":"run_...","links":[...]} -> {"created":n,"results":[{id,created,from,to,relation}]}

# articles (upsert by slug, made from the title if no slug is given; needs sources or entities to cite;
#   entity_ids and source_urls are accepted as aliases of entities and sources)
curl -X POST $API/v1/agent/articles $H -d '{"title":"...","kind":"guide","summary":"...","body_md":"...","region":"thailand","entities":["slug-or-id"],"topics":["solar-energy"],"sources":["https://..."],"run_id":"run_..."}'

# recent full entities (same shape as GET /v1/entities/:id), published and updated since a date, newest first
curl "$API/v1/agent/entities?since=2026-12-01T00:00:00Z&limit=50" $H     # -> {"entities":[...]} (limit max 100)

# finish the run
curl -X PATCH $API/v1/agent/runs/run_... $H -d '{"finished":true,"stats":{"added":4,"held":2,"links":5,"articles":1},"summary":"Telegram text"}'
# -> {"ok":true,"run":{...}}

# undo: hide an entity or article by id or slug (a link id lnk_... is deleted and the deleted row is returned); unhide restores
curl -X POST $API/v1/agent/hide $H -d '{"id":"ent_..."}'
curl -X POST $API/v1/agent/unhide $H -d '{"id":"ent_..."}'
```

## Going live (Ivan)

```bash
npx wrangler login
npx wrangler d1 create openature          # put the printed database_id into wrangler.jsonc
npx wrangler d1 migrations apply openature --remote
npx wrangler secret put AGENT_TOKEN       # long random string; also goes into the VPS agent env file
npx wrangler secret put IP_SALT           # any random string
npx wrangler deploy
```
