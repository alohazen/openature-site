# Importing existing Openature data

`build-seed.ts` turns everything Openature already had into `db/seed/out/seed.sql` (not committed):

| Source | Becomes |
|---|---|
| `src/data/ecosystemData.ts`, `src/data/openatureData.ts` (site data) | published entities, topics, regions, sources, facts, links, articles |
| `old-catalog.ts` (old private site, 7 records) | published entities |
| Fieldbook spreadsheets (`../Openature Fieldbook/03 Research/*.xlsx`) | 4P's report metrics and SX2026 metrics as facts; ~520 organisations, people and activities as `candidates` for the research agent to verify, enrich and publish |

```bash
# 1. spreadsheets -> JSON (outside the repo)
uv run --with openpyxl python3 db/import/xlsx-to-json.py "../../Openature Fieldbook/03 Research" /tmp/fieldbook.json
# 2. build the SQL
BASE_URL=/ bun db/import/build-seed.ts /tmp/fieldbook.json
# 3. load (local first; drop --local for the real Cloudflare database)
npx wrangler d1 execute openature --local --file db/schema.sql
npx wrangler d1 execute openature --local --file db/seed/out/seed.sql
```

Run it once on an empty database. IDs are generated fresh on every build.
Result on 6 Dec 2026: 52 entities (10 duplicates merged), 44 links, 111 facts, 4 articles, 522 new candidates (+10 already known).
