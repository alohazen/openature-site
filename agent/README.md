# Openature research agent (workstream D)

Runs on the VPS as `gainclaude`, twice a week (Monday and Thursday). Each run finds sustainability
businesses, people, places, communities, experiences and knowledge in Asia. It checks them automatically,
publishes the ones that pass through the agent API, connects them to records that already exist, writes up
to 2 articles or guides a week, and saves a short summary for Ivan.

There is no human review step. Everything the agent writes carries its `run_id`, so any record can be hidden
again (`POST /v1/agent/hide`, or "remove X" in Telegram).

## Pipeline (`src/research.ts`)

1. **Run**: `POST /v1/agent/runs` with the brief.
2. **Brief** (`src/brief.ts`): topics × countries/cities from `GET /v1/topics` and `GET /v1/regions`. The
   selection rotates every run (it is seeded by the date). The brief also asks for "new this week" news and
   sustainability-report searches.
3. **Discover** (`src/discover/`), using free sources only. Every request respects robots.txt, waits 3 s
   between requests to the same host, and sends the user agent `OpenatureResearchBot`.
   - Wikipedia search, plus the page summary and the official website from Wikidata.
   - OpenStreetMap Overpass, with map tags per topic (refill and zero-waste shops, repair cafés, organic
     farms, solar plants, nature reserves…). Nominatim finds city areas.
   - RSS feeds of sustainability news (Eco-Business, Mongabay, Dialogue Earth). A free model lists the named
     organisations in this week's Asian items.
   - GDELT for sustainability-report news. GDELT currently throttles the VPS IP, so it usually returns
     nothing and is skipped.
   - Not used: DuckDuckGo answers bots with a challenge page, and robots.txt disallows Bing and Google News
     search. The agent does not get around either.
   - Fieldbook research imported as `new` candidates (SX2026, 4P's report): up to 15 a run, with a specific
     source page first. Rows that only have a generic catalog page, or no URL, stay `new` until a better
     source exists. A published Fieldbook record is linked to its event (`presented_at`) or report.
   - Held candidates from earlier runs are retried first. Sources are taken in turn, so one noisy query
     cannot fill a run. Wikipedia pages about general topics (countries, periods, concepts) are skipped.
4. **Dedup**: `POST /v1/agent/lookup` with names, URLs and `dedup_key`s. Run again with the final name
   before publishing.
5. **Quick checks** (`src/checks.ts`, `src/jev.ts`): Claude Haiku (or, with `LLM_PROVIDER=openrouter`, TypeSafe Jev
   through OpenRouter's Decisions API) asks:
   - in Asia? (yes/no)
   - a specific, real entity? (yes/no)
   - sustainability-relevant? (yes/no)
   - which pillar? (choice)
   - which topic? (choice)
   - evidence (score 0–10)

   If Claude is unavailable, or Jev has no key or no credit (HTTP 402), the same questions go to a free chat
   model that answers in JSON.
   Missing answers fail closed.
6. **Deep research** (`src/extract.ts`) for the strongest candidates. The agent fetches the evidence page,
   the official website and its About page. A free model then extracts a structured record. **The code then
   deletes anything the sources do not back**:
   - quotes that are not found word for word;
   - facts whose number is not on their source page;
   - related names that are not on the page;
   - unknown country, region or topic slugs.

   A record whose name is not in the sources is dropped. A final Jev check follows:
   - is every statement supported?
   - is there a credible source?
   - is it in Asia?
   - evidence score.

   The record is **published** only if every check passes, the evidence score is at least 6 and at least
   one source URL works right now. Otherwise it is stored as a **held** candidate and retried next run. After
   3 attempts it becomes `rejected`.
7. **Connections**: related names found in the sources are looked up. Matches become documented
   `links` (`partners_with`, `supplies`, `member_of`…), each with its source URL.
8. **Articles** (`src/articles.ts`): one per run, at most 2 per ISO week. The agent picks a topic with at
   least 3 sourced records from the last 21 days. It writes only from those records. Every link must be one
   of their source URLs, and the article must cite at least 3 records. Otherwise it is not published.
9. **Finish**: `PATCH /v1/agent/runs/:id` with stats and the summary. The summary is written to
   `outbox/` (see Telegram below).

## Commands

```bash
bun test                                         # unit + pipeline tests against the mock API
bun src/main.ts run --dry-run --mock             # full run, local mock API, prints what it would publish
bun src/main.ts run --dry-run                    # reads the real API, writes nothing
bun src/main.ts run                              # real run (needs AGENT_TOKEN)
bun src/mock-api.ts --port 8788 --state mock.json   # stand-alone mock of the agent API
```

Options:
- `--max-leads N` caps the number of leads.
- `--no-articles` skips article writing.
- `--notify` allows `notify.command` to send the summary. It is never used in a dry run and is off by default.

Each run writes:
- `logs/<time>_<run>.jsonl`: every decision with its reason;
- `logs/<run>_dry-run-writes.json`: in a dry run, the exact payloads it would have sent;
- `outbox/<date>_<run>.txt`: the summary;
- `outbox/<run>.json`: the stats.

## Configuration

- `config.json` holds limits, thresholds, models, feeds, politeness and notify settings. `AGENT_CONFIG`
  points to another file.
- Secrets live in `~/.config/openature-agent/env` (mode 600, never in git). See `.env.example`:
  - `LLM_PROVIDER` (`claude`, `openrouter` or `ollama`; default `claude`) and `CLAUDE_BIN` (optional)
  - `OPENROUTER_API_KEY`
  - `OPENATURE_API_URL`
  - `AGENT_TOKEN`
  - `OLLAMA_URL` and `OLLAMA_MODEL` (optional)
- Models: `LLM_PROVIDER` in the env file chooses them.
  - `claude` (the default): Claude Code in headless mode (`claude -p --output-format json`), on Ivan's Claude
    subscription login on the VPS (`/home/gainclaude/.local/bin/claude`, see `models.claude` in `config.json`).
    - Haiku (`--model haiku`) answers the checks.
    - Claude Code's default model does extraction and article writing.
    - Claude gets no tools at all (`--tools ""`), no MCP servers, no settings or hooks, and no saved sessions,
      and it runs in an empty folder. It only reads the prompt and answers in JSON. The agent's own code fetches
      the pages and does every write to the API.
    - Each call has a timeout (300 s) and one retry.
    - A plan limit or an expired login turns Claude off for the rest of the run. The free path below takes over,
      and the run summary says so.
  - `openrouter`: Jev plus the free OpenRouter models, then Ollama.
  - `ollama`: the local model only.
- The OpenRouter path:
  - Jev (`typesafe/jev-1.13`) for checks, about $0.04 per 1,000 candidates.
  - Free OpenRouter chat models in order: `nvidia/nemotron-3.5-super-vl:free`, then
    `baidu/ernie-5.5-flash-preview:free`, then `nvidia/nemotron-3-ultra-550b-a55b:free`.
  - Ollama on the VPS as the last fallback. It runs on CPU and is slow: a cold load takes 100 s.

## Agent API

The contract is in `docs/IMPLEMENTATION.md`, plus two read endpoints that the API session added:
- `GET /v1/agent/candidates?status=held&max_attempts=3`
- `GET /v1/agent/entities?since=`

The exact request bodies are in `src/types.ts`. `src/mock-api.ts` implements all of it in memory, including
the same validation (a source is required, quotes must be under 30 words, the country must exist).

## On the VPS

```
/home/gainclaude/.bun/bin/bun                      bun 1.4.2 (official release, checksum verified)
/home/OS-GAIN/workspaces/openature/agent/          this folder (+ ../db/ids.ts, ../site/ = the repo)
                                                   ~/claude-code/openature is a symlink to it
/home/gainclaude/.config/openature-agent/env       secrets, mode 600
```

- Deploy with `rsync -a --exclude node_modules --exclude logs --exclude outbox agent db OS-GAIN-Claude:/home/OS-GAIN/workspaces/openature/`.
- `deploy/install-cron.sh dry|mock|live|off` manages the crontab entry: Monday and Thursday at 02:00 Bangkok
  time (19:00 UTC on Sunday and Wednesday; the VPS clock is UTC), through `deploy/run.sh`.
- Until Ivan approves real writes, the schedule is `dry`: it reads the live API and writes nothing.

## Telegram summary

Hermes/Jeison runs as the `hermes` user. `gainclaude` cannot read Hermes' files, and Hermes' dashboard API
on localhost needs a token, so the agent does not send anything itself. It writes the summary to `outbox/`
(`latest.txt` after each real run). Two ways to deliver it, both needing Ivan:

1. **Hermes cron job (recommended)**: ask Jeison to add a Hermes cron job for Mon/Thu 08:00 Bangkok that
   reads `/home/OS-GAIN/workspaces/openature/agent/outbox/latest.txt` and sends it as-is when it is new.
   Hermes can already read it: the folders down to `openature/` belong to `hermes`, and `outbox/` is readable.
2. **Command hook**: set `notify.command` in `config.json` to a command that reads the summary on stdin and
   sends it, for example a small Hermes "send message" wrapper that root installs for `gainclaude`. Then
   add `--notify` to the live cron line.
