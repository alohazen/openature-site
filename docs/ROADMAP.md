# Openature: system check and feature plan (8 Dec 2026)

One page for: what Openature is, what is running today, and every feature still to build and set up, in order.
`PLAN.md` explains why the pieces exist and `IMPLEMENTATION.md` explains how they are wired. Update the status
column as work lands.

---

## 1. What Openature is

**An open, source-linked guide to sustainability in Asia.** People use it to learn how to live and work more
sustainably and to find the places, businesses, communities and events doing it near them. AI assistants use it as
evidence they can cite.

**Who it serves, in order:**

1. **Explorers**: people curious about sustainability. They arrive from Google or an AI answer, land on a **guide**
   ("how to start composting in Bangkok", "zero-waste shops in Chiang Mai"), and go on to the records and events
   behind it.
2. **AI agents**: every page is a clean, sourced answer; `llms.txt`, JSON-LD and an MCP server let assistants search
   Openature and cite it (GEO).
3. **Event-goers**: sustainability events by city and date.
4. **Businesses** (revenue, later): data/API access and research requests.

**Rules that don't change:**
- Every record has a source.
- Nobody can pay to be listed or ranked.
- The research agent publishes automatically, and anything can be hidden again.
- Launch budget is close to zero.

**How the pieces fit:**

```
VPS (OS-GAIN)                         Cloudflare                                  People and AI
──────────────                        ──────────                                  ─────────────
Research agent ── Mon/Thu ──▶ API Worker ──▶ D1 database ──▶ Website (pre-rendered pages)  ──▶ Google, readers
  (finds, checks, writes)       (openature-api)   (openature)      (openature-web)               ──▶ AI crawlers (llms.txt)
Nightly backup ◀──────────────────────────────────┘            MCP server (in the API) ──▶ AI assistants
Hermes / Jeison ── Telegram summary to Ivan                       Forms ──▶ submissions
```

---

## 2. System check (8 Dec 2026)

| Part | Where | Status | Notes |
|---|---|---|---|
| **Public site (what people see today)** | `alohazen.github.io/openature-site` (GitHub Pages, `main`) | ⚠️ Old | A JavaScript app: the HTML is a 1.5 KB empty shell, so Google and AI crawlers see almost nothing. Forms don't work (no server). |
| **New site** | `openature-web.gainulin-doing.workers.dev` (Cloudflare) | ✅ Up, ⚠️ not used | 110 pre-rendered pages, sitemap, robots, `llms.txt`, JSON-LD. Deployed 6 Dec, so it's missing the new privacy/terms/credits pages. **Still built from the old data files (46 records), not from the database.** No domain points to it. |
| **API + MCP** | `openature-api.gainulin-doing.workers.dev` | ✅ Up | Search works; all 7 MCP tools answer. Deployed 6 Dec. |
| **Database (D1)** | `openature`, 1.1 MB | ✅ | 52 records (49 published, 3 archived), 43 links, 55 sources, 111 facts, 4 articles, 18 topics, 8 countries. **522 Fieldbook leads waiting** for the agent. 0 form submissions (forms aren't connected). The only run so far is the initial import. |
| **Research agent** | VPS `openature/agent/`, Claude Code (Haiku) for checks | ✅ Scheduled (dry) | Mon + Thu 02:00 Bangkok, dry run (writes nothing). The first scheduled run is the night of Wed 9 Dec (UTC). It has never published for real. |
| **Telegram summary** | Hermes / Jeison | ❌ Not wired | The agent writes `outbox/latest.txt`; Jeison doesn't send it yet. |
| **Backups** | VPS `openature/backups/d1/` | ✅ | Nightly 03:00 Bangkok; the first one ran 7 Dec. Restore tested. |
| **GitHub** | `alohazen/openature-site` | ✅ | The VPS is logged in as alohazen. `feat/platform-foundation` is pushed; `main` is still the old site. |
| **Deploy pipeline** | `.github/workflows/deploy-cloudflare.yml` | ⚠️ Manual | Needs Cloudflare secrets in GitHub. Deploys so far were done by hand from the VPS. |
| **Domain / email** | none | ❌ | The contact page shows `hello@openature.org`, which doesn't exist. |
| **Analytics / Search Console** | none | ❌ | |
| **Images** | 43 records have an `image_url` | ⚠️ Unknown origin | Imported from the old site; their licences are unknown. |
| **VPS health** | | ✅ | Disk 23% used, 12 GB RAM free, Hermes gateway and Ollama running. |

**In one line:** the engine is built and running, but the public still sees the old, empty-to-Google site. **Going
live is the first job.**

---

## 3. Feature plan

Status: ✅ done · 🔨 in progress · ⬜ to do · 🙋 needs Ivan.
"Who": **C** = Claude on the VPS, **I** = Ivan (accounts, money, decisions).

### Phase 1: go live (next 1–2 weeks)

| # | Feature | Who | Status | Done when |
|---|---|---|---|---|
| 1.1 | **Domain**: buy one (Cloudflare Registrar sells at cost) | I | 🙋 | Domain in the Cloudflare account |
| 1.2 | **Email on the domain**: Cloudflare Email Routing (free) forwards `hello@` to Ivan's inbox | C+I | ⬜ | Mail to hello@ arrives |
| 1.3 | **Site reads the database**: the build pulls published records and articles from D1 (through the API) instead of `src/data/*.ts` | C | 🔨 built, not deployed | The new site shows the 49 DB records + 4 articles; agent records appear after the next build |
| 1.4 | **Rebuild after each agent run**: the agent triggers a deploy when it published something | C | ⬜ | A new record is online within minutes of a run |
| 1.5 | **Forms → API**: newsletter, submit, correction and research forms post to `/v1/forms/*`, with Cloudflare Turnstile against spam | C | ⬜ | A test submission lands in D1 |
| 1.6 | **Deploy pipeline**: push to `main` → GitHub Action deploys web + API to Cloudflare | C (+I adds 1 token) | ⬜ | Merging to `main` deploys without the VPS |
| 1.7 | **Switch-over**: the domain points to Cloudflare; GitHub Pages redirects to the domain; `SITE_URL` set everywhere | C (after 1.1) | ⬜ | Domain serves the pre-rendered site |
| 1.8 | **Analytics + Search Console + Bing**: Cloudflare Web Analytics (no cookies); sitemap submitted | C+I | ⬜ | First data in both |
| 1.9 | **Legal pages**: privacy, terms, credits | C | ✅ (local) | Live with 1.7 |
| 1.10 | **Image audit**: check the origin of the 43 existing images; replace any we have no rights to | C | ⬜ | Every image has a known source and licence |
| 1.11 | **Agent goes live**: review 2 dry runs, then switch to real publishing | C+I | 🙋 | Ivan says go |
| 1.12 | **Telegram summary**: Jeison sends `outbox/latest.txt` after each run | I (ask Jeison) / C | ⬜ | Summary arrives in Telegram |
| 1.13 | **Nightly backups** | C | ✅ | |
| 1.14 | **GitHub access from the VPS** | C | ✅ | |

### Phase 2: guides first (the SEO/GEO core)

| # | Feature | Who | Status | Done when |
|---|---|---|---|---|
| 2.1 | **Question bank**: real questions people ask (topic × city), from Search Console, Fieldbook themes and Ivan's priorities | C | ⬜ | 50+ questions with status |
| 2.2 | **Question-led research runs**: each run picks 2–3 questions and finds 5–15 records that answer them | C | ⬜ | Run log shows records found per question |
| 2.3 | **Relevance check**: "does this directly help someone act on <question>?" before deep research (drops towns, hotels and universities) | C | ⬜ | Precision visibly better in dry runs |
| 2.4 | **Use the 522 Fieldbook leads** (already in the queue) | C | 🔨 | Leads worked through or rejected |
| 2.5 | **Guide template**: answer first, steps, places near you, sources, "last checked", FAQ (`FAQPage` JSON-LD) | C | ⬜ | Template live |
| 2.6 | **Guide quality bar**: ≥5 sourced records, a "how we researched this" box, held 24 h with a Telegram preview so Ivan can stop it | C | 🙋 decide | Ivan picks auto vs 24 h stop window |
| 2.7 | **Topic × city hub pages** generated from the DB ("Refill shops in Chiang Mai: 12 places") | C | ⬜ | Hubs in the sitemap |
| 2.8 | **GEO extras**: short quotable fact lines, open dataset download (CC BY), MCP server listed in public MCP directories | C | ⬜ | Dataset URL in `llms.txt` |

### Phase 3: events

| # | Feature | Who | Status | Done when |
|---|---|---|---|---|
| 3.1 | **Events table** with real date, city and online columns (today events sit as JSON on 3 records) | C | ⬜ | Migration applied |
| 3.2 | **Event sources**: organisers' own calendars (ICS) from records we have, conference lists, Fieldbook; platforms only through permitted feeds/APIs, never scraping | C | ⬜ | ≥20 upcoming events found automatically |
| 3.3 | **Submit an event** form | C | ⬜ | Organisers can add events |
| 3.4 | **/events** by city, month and topic; "this weekend in <city>"; `Event` JSON-LD for Google event search | C | ⬜ | Pages live |
| 3.5 | **Daily expiry job**: past events move to an archive | C | ⬜ | |

### Phase 4: newsletter

| # | Feature | Who | Status | Done when |
|---|---|---|---|---|
| 4.1 | **Pick a provider** (Buttondown or MailerLite; both have free starter tiers) | I | 🙋 | Account created |
| 4.2 | **Connect the signup form** → provider (double opt-in, unsubscribe; SPF/DKIM/DMARC on the domain) | C | ⬜ | A test signup gets the confirm email |
| 4.3 | **Weekly digest drafted by the agent**: new guides, new places near you, upcoming events; same 24 h stop window | C | ⬜ | First issue sent |
| 4.4 | Segments by city/topic | C | ⬜ later | |

### Phase 5: images and design system

| # | Feature | Who | Status | Done when |
|---|---|---|---|---|
| 5.1 | **`DESIGN.md`**: tokens (off-white canvas, ink, mint/sky/ochre, Inter + Geist Mono), type scale, components | C+I | ⬜ | Doc + `/system` page match |
| 5.2 | **Generated cover cards** (title, place, topic icon, pillar colour, OSM map snippet): the default image for every record and guide | C | ⬜ | Every page has a branded image, no rights risk |
| 5.3 | **Openly licensed photos** from Wikimedia Commons / Openverse, with licence, author and source stored and shown | C | ⬜ | |
| 5.4 | **Branding recipe** (duotone + frame + credit) applied only where the licence allows changes; originals kept | C | ⬜ | |
| 5.5 | **Images in R2** (`images` table + Cloudflare R2, free 10 GB) | C | ⬜ | |
| 5.6 | Organisations can upload their own images with permission (submit/claim flow) | C | ⬜ later | |

**Image rule:** the agent never copies photos from articles or company websites. They are copyrighted, and branding
them makes it worse.

### Phase 6: keeping it fresh

| # | Feature | Who | Status | Done when |
|---|---|---|---|---|
| 6.1 | **Weekly link check**: 2 failures in a row → record marked outdated, never silently deleted | C | ⬜ | |
| 6.2 | **Re-verify each record every ~6 months** (`checked_at` already exists) | C | ⬜ | |
| 6.3 | **Guide refresh** when ≥3 new matching records arrive or after 6 months | C | ⬜ | |
| 6.4 | **/admin on the Worker**: hide/undo, submissions queue (Telegram "remove X" already works through the API) | C | ⬜ | |
| 6.5 | **Corrections loop**: visitor correction → agent re-checks the source → one Telegram line | C | ⬜ | |

### Phase 7: revenue (only when someone asks)

| # | Feature | Who | Status | Done when |
|---|---|---|---|---|
| 7.1 | **Open dataset** (free, CC BY; it's also good for GEO) | C | ⬜ | |
| 7.2 | **Business API keys** (bulk export, higher limits), issued by hand first | C | ⬜ | |
| 7.3 | **Payments**: Stripe Payment Links, or Lemon Squeezy/Paddle (they handle VAT); no checkout code at first | I+C | ⬜ later | First paid customer |
| 7.4 | **Research requests** as a paid service | I | ⬜ later | |
| 7.5 | Labelled newsletter sponsorship (never placement or ranking) | I | ⬜ later | |

---

## 4. Accounts and services to set up

| Service | Why | Cost | Status |
|---|---|---|---|
| Cloudflare | Site, API, database, later R2 images, Email Routing, Turnstile, analytics | Free (maybe $5/mo later) | ✅ connected on the VPS |
| GitHub | Code + automatic deploys | Free | ✅ connected on the VPS |
| Domain | SEO, email, trust | ~$10–15/yr | 🙋 |
| Google Search Console + Bing Webmaster | See what people search; submit the sitemap | Free | ⬜ after the domain |
| Newsletter provider | Sending, unsubscribe, compliance | Free tier | 🙋 pick one |
| Claude (headless on the VPS) | Agent checks and writing (default provider) | Ivan's Claude plan | ✅ |
| OpenRouter | Backup models for the agent | A few $ of credit, optional | Optional |
| Stripe / Lemon Squeezy | Payments | Per transaction | Later |

---

## 5. How it stays light

- **One database, one API Worker, one static site, one VPS job.** No new service until one is clearly needed.
- **Pages are pre-built HTML**, so visitors never wait for the database; it only serves search, the API and forms.
- **Size:** about 2–5 KB per record, so 100k records ≈ 500 MB, which fits D1 for years. Images live in R2, never in
  the database. Old run logs get archived. If it ever grows past that: split events off or shard by region, and add
  vector search only when full-text search isn't enough.
- **Fresh by schedule, not by hand:** agent Mon/Thu, link check weekly, event expiry daily, re-verify every 6 months,
  backups nightly.

---

## 6. Decisions for Ivan

1. **Domain name**: blocks Phase 1.
2. **Guides**: fully automatic, or a 24 h stop window with a Telegram preview (recommended)?
3. **Agent live**: go after the first two dry runs look right?
4. **Newsletter provider**: Buttondown or MailerLite?
5. **Scope**: Asia only, or global events and guides too?
6. **Images**: agree that generated cover cards are the default and the agent never copies photos?

---

## 7. Next steps (Claude, no blockers)

1.3 site reads the database → 1.5 forms → 1.10 image audit → 2.3 relevance check → 1.6 deploy pipeline (needs one
Cloudflare token from Ivan). Everything else in Phase 1 waits for the domain.
