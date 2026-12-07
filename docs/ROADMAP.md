# Openature: review and roadmap (7 Dec 2026)

A review of where the project stands against Ivan's goals, and the plan for what to build next. `PLAN.md` explains
why the pieces exist and `IMPLEMENTATION.md` explains how they are wired. This file covers what is missing and in
what order to build it. It is a working draft: change it as decisions are made.

## 1. Where we are

| Piece | State |
|---|---|
| Database schema (D1) | Built: entities, links, sources, facts, articles, runs, candidates, submissions, full-text search. Bound to the real D1 database. |
| Website | Pre-rendered pages, SEO meta, JSON-LD, sitemap, `llms.txt` built. **Still live on GitHub Pages and still reads the old TypeScript files in `src/data/`, not the database.** Forms post to `/api/*`, which doesn't exist on GitHub Pages, so newsletter, submit and corrections don't work live. |
| API + MCP Worker | Built and tested; the agent write API, read API, forms and MCP tools exist. |
| Research agent | Works end to end in dry runs. **Not scheduled** (no crontab). The Telegram summary isn't wired to Jeison yet. |
| Backups | The nightly export in `IMPLEMENTATION.md` **doesn't exist yet**: there is no backups folder. |
| Domain | None. The site lives at `alohazen.github.io/openature-site/`, which holds back SEO more than anything else. |
| Git | Local only: the repo has no GitHub remote, and none of the platform work is pushed. |

**What the last dry run says about quality (7 Dec):** of 16 leads, 3 would be published: "Mae Sai" (a town),
"Mahakam River" and a dolphin study. Rejected leads included hotels, universities and a painter. The checks are doing
their job (nothing false gets through), but **discovery finds "things in Asia" rather than "useful sustainability
answers"**. That is the main methodology problem; see section 4.

## 2. What the site is for

Ivan's priorities, in order:

1. **Explorers**: people who want to learn about and take part in sustainability. They come from search engines and
   AI answers, so they land on a **guide or article first**, not on the directory.
2. **AI agents**: they cite Openature as evidence, so every page has to be a clean, sourced, machine-readable answer.
3. **Events**: help people find sustainability events near them.
4. **Businesses**: database/API access and research requests (revenue later; nobody pays to be listed or ranked).

So the content model changes emphasis:

```
Guides (evergreen "how to / what is", one per real question)      ← what people search for
   └─ cite and link → Directory records (businesses, places, people, projects)   ← the evidence
Articles (news-led, timely, "what happened / who is doing it")     ← freshness, newsletter
Events (dated, expire, near you)                                   ← return visits, newsletter
Topic × place hubs ("Zero-waste in Bangkok")                       ← SEO landing pages built from the records
```

The directory stays the asset that makes the guides credible and hard to copy, but **the front door is the guides.**

## 3. Gaps, most important first

1. **Switch-over isn't done** (workstream E): the site doesn't read the database, the forms are dead and there is no domain. Until this ships, nothing the agent publishes reaches anyone.
2. **Discovery quality**: it is entity-first rather than question-first (section 4).
3. **No events pipeline**: events are just entities with dates in a JSON field. Nothing finds them, expires them or lists them by date and place.
4. **No images**: the agent stores none, and the site uses 8 stock-style images.
5. **No backups** of D1.
6. **Newsletter**: emails are collected (once the forms work) but nothing is ever sent.
7. **No analytics or Search Console**: we can't see what people search for or read.
8. **Legal pages**: privacy policy (needed for email collection), terms, image credits and a takedown/correction policy.
9. **Guides need a higher bar than records.** AI-written pages published with no review are the content Google's ranking down-weights. See section 9.
10. **Payments**: nothing is set up. That is right for now (section 12).

## 4. Research methodology

### Now
Topics × countries → Wikipedia, OpenStreetMap, news RSS, Fieldbook → yes/no checks → deep extraction (keep only
what the sources literally say) → publish if evidence ≥ 6 → link related records → write articles from fresh records.

The safety design is good and should stay: quotes are checked word for word, numbers must appear on the source page,
there is a held pile and retries, everything is undoable, and the agent respects robots.txt.

### Change: start from questions, not from entities
Each run starts from a **guide brief**: a real question people ask, for example "where to refill household products in
Chiang Mai", "how to install rooftop solar in Vietnam" or "zero-waste shops in Bangkok". The agent researches the
records that answer it. A record earns its place because it serves a guide.

1. **Question bank** (`agent/questions.json`, then a `questions` table): built from Search Console queries once the
   domain is live, "People also ask"-style phrasing, Fieldbook themes and Ivan's priorities. Each question has a
   topic, a place and a status (`open` / `answered` / `refresh_due`).
2. **Per run:** pick 2–3 open questions → find 5–15 records that answer them (OSM for shops, farms and repair cafés;
   official sites; news; directories) → the usual checks → write or refresh the guide when it has at least 5
   sourced records.
3. **Relevance check before anything else:** add a yes/no question, "does this directly help someone act on <question>?".
   It would have dropped Mae Sai, the hotels and the universities.
4. **Better sources by type:**
   - Businesses and places: OSM tags, official websites, certified lists (B Corp directory, Green Key / Green Globe hotels, organic certifications, national green-label lists).
   - Knowledge: open-access papers (OpenAlex, CORE), NGO reports, government data.
   - News: the existing RSS feeds plus country outlets.
   - Events: see section 7.
   - Wikipedia only for well-known organisations, not as a lead source.
5. **Keep:** the free-tier-first model choice, the 90-minute run cap and the politeness rules.

## 5. Keeping it updated

| What | How often | How |
|---|---|---|
| New records and guides | Mon + Thu runs | As above |
| Link check | Weekly, light | HEAD-request every source URL; 2 failures in a row → `evidence = outdated`; the record is shown with a notice, never silently deleted |
| Re-verify records | Each record every ~6 months (`checked_at` exists) | Re-fetch the official site; update or mark closed |
| Guides | When ≥3 new records match, or every 6 months | Refresh and show a "last updated" date (helps SEO and GEO) |
| Events | Daily, tiny job | Past events move to an archive automatically; no model needed |
| Corrections from visitors | As they arrive | `submissions` → the agent re-checks the source → Telegram line to Ivan |
| Backups | Nightly | `wrangler d1 export` to the VPS, keep 14 days + monthly copies |

## 6. Database: what's in it, how big, how to keep it light

**What we store:** structured records (name, summary, place, website, pillar-specific fields), sources (URL, title,
date, a short quote), extracted facts with their source, typed links between records, articles and guides, events,
image metadata (not image files), and run and candidate logs.

**What we don't store:** full page text (re-fetch when needed), image files (they go in R2), visitor tracking data.

**How big can it get?** A record with its sources and links is roughly 2–5 KB.

| Records | Approx. size |
|---|---|
| 10k | ~50 MB |
| 100k | ~500 MB |
| 1M | ~5 GB |

D1's free plan allows about 500 MB per database, and the $5/month Workers paid plan about 10 GB per database
(check current limits before upgrading). At two runs a week we reach 100k records only after years. If we ever do:

1. Archive old `runs` and `candidates` rows and raw logs (they grow fastest) to R2 as monthly files.
2. Split by type (for example a separate events database) or by region.
3. Add vector search (Vectorize) for semantic queries only when full-text search stops being enough.

**Keep it simple:**
- One database, one Worker, static pre-rendered pages and the VPS only for the agent. No new services until one is clearly needed.
- Pre-render from a nightly D1 export, so pages are static files and the database only serves search, the API and forms.
- Postpone graph depth 2, vector search and the business API until traffic asks for them.

## 7. Events

**Schema:** a dedicated `events` table (or `entities` with indexed columns): `starts_at`, `ends_at`, `timezone`,
`city_id`, `venue`, `online`, `price_type`, `organiser_id`, `official_url`, `status` (`upcoming` / `past` / `cancelled`).
Date queries need real indexed columns, not JSON. The site already has a rich `EventItem` type to map onto.

**Where events come from (allowed sources only):**
- Organisers' own pages and calendars (ICS feeds) from records we already have: zero-waste shops, farms, NGOs. This is the best source, and it grows with the directory.
- Event platforms only through permitted routes: public ICS/RSS feeds and official APIs, within their terms. Most platforms forbid scraping, so the agent must not scrape them.
- The **submit form** (`kind = event`): organisers submit; it is auto-checked like any record.
- Fieldbook / conference lists (for example the SX2026 pattern).

**Site:** `/events` filtered by city, month and topic; "this weekend in <city>" pages; schema.org `Event` JSON-LD
(Google shows these in event search); expired events stay as an archive for history.

## 8. Images and branding

**The rule we must follow:** an image on someone's website or in a news article is copyrighted by default. We can't
copy it, re-host it or "brand" it without a licence. Adding our frame or colours makes it a derivative work, which
needs even more permission. Doing this automatically at scale would invite takedown notices and could get the
domain penalised. So the agent **must not take arbitrary images from sources.**

**What we can do, in order of preference:**

1. **Openly licensed images:** Wikimedia Commons and Openverse (CC0, CC BY, CC BY-SA), and Unsplash/Pexels-style
   licences. Store the licence, author and source URL for each one, and show the credit. Only CC0, CC BY and similar
   licences allow branding. CC BY-SA allows it, but the branded result must use the same licence. "No derivatives"
   licences: original only.
2. **Images from the organisation itself, with permission:** the submit and claim flow asks the organisation to
   upload or allow images ("I own these and allow Openature to use them"). Press kits that state reuse terms also count.
3. **Our own branded cover images, generated from data:** a consistent card design (title, place, topic icon,
   colour by pillar, map snippet from OpenStreetMap with its credit). Every record and guide gets one at no cost and
   no rights risk, and they make the site look consistent. This should be the default.
4. **Linking without copying:** the source's own preview image can be shown as a link card only when the licence
   allows. Otherwise use option 3.

**Branding treatment** (for images whose licence allows changes): one recipe applied by a script, for example a
duotone in the brand palette, a fixed aspect ratio, a corner mark and a credit line. Keep the original next to the
branded version in R2 (`images/<id>/original.jpg`, `branded.webp`, plus sizes).

**Storage:** an `images` table (`id`, `entity_id`, `r2_key`, `width`, `height`, `licence`, `author`, `source_url`,
`alt_text`, `branded`) and Cloudflare R2 (10 GB free, no egress fees). Resizing at build time or with Cloudflare
Images if needed.

## 9. SEO and GEO

**Built:** pre-rendered HTML, meta tags, JSON-LD, sitemap, robots that welcome AI crawlers, `llms.txt`, MCP.

**Missing:**
- **A custom domain** (blocks everything else; GitHub Pages subpaths rank poorly).
- **Search Console + Bing Webmaster**, and a sitemap submitted to both.
- **Guide quality bar** (Google's "helpful content" and E-E-A-T criteria):
  - every guide answers one question in its first paragraph;
  - it cites at least 5 sourced records;
  - it has a visible "how we researched this" box and a "last checked" date;
  - it names its author ("Openature research team"), backed by a public methodology page (one exists in `MethodologyPage.tsx`).
  - **Suggestion:** guides wait 24 h in the held pile and Jeison sends a preview link, so Ivan can stop one by replying. If he doesn't, it publishes. Records stay fully automatic.
- **Topic × place hub pages** generated from the database ("Refill shops in Chiang Mai: 12 places, verified Dec 2026").
- **GEO / being cited by AI:**
  - short, quotable fact lines with sources on every page;
  - stable URLs;
  - an open dataset download (CSV/JSON under CC BY, which credits Openature);
  - FAQ sections marked up as `FAQPage`;
  - the MCP server listed in public MCP directories.
- **Internal links:** guide → records → related guides. The `links` table makes this automatic.

## 10. Design system

The current tokens: an off-white canvas, ink, pastel mint/sky/ochre accents, Inter + Geist Mono, an editorial feel.
They are a good base. Next:

1. Write it down as `DESIGN.md`: tokens, type scale, spacing, components (record card, guide layout, event card, source badge, credit line, branded cover image).
2. Add the **image system** from section 8: cover-card template, duotone recipe, aspect ratios, credit style.
3. Add **guide and event templates**, the two page types that matter most now.
4. Check contrast (the pastels on white) and mobile layouts.

We iterate on this together page by page; the design skills available here (design critique, accessibility review,
design system) can help.

## 11. Email newsletter

- **What:** a weekly email built from that week's guides, new records near the reader and upcoming events. The agent drafts it from the database; the same 24 h stop window applies.
- **Tool:** a small newsletter service rather than our own sender (deliverability, unsubscribe and legal compliance are handled for us). Options with free starter tiers: Buttondown, MailerLite, or Resend for sending from our own Worker. The Worker forwards each subscribe form to the service through its API. Recommendation: Buttondown or MailerLite to start.
- **Must have:** double opt-in, one-click unsubscribe, a privacy policy, and a sending domain set up properly (SPF/DKIM/DMARC). This needs the custom domain.
- **Later:** segments by city or topic ("events in Bangkok").

## 12. Payments

There is nothing to sell yet that people are asking for, so **don't build payments now**. When there is:

- **What could be sold** (never placement or ranking):
  - API and bulk data access for businesses;
  - research requests (custom reports);
  - supporter memberships / donations;
  - later, clearly labelled sponsorship of a newsletter issue.
- **How:**
  - Start with **Stripe Payment Links** or **Lemon Squeezy / Paddle** (they act as merchant of record and handle VAT and sales tax, which is simpler from Thailand) and no checkout code.
  - API keys are issued by hand at first, then automatically from a webhook once volume justifies it.
- Check that the chosen provider supports the business entity and country it is registered in.

## 13. Other things to set up

- Cloudflare Web Analytics (free, no cookies, so no consent banner).
- Error alerts: the Worker logs errors and the agent run summary flags failures.
- The `/admin` hide/undo page on the Worker (Telegram "remove X" already exists through the agent API).
- Rate limits on public forms (Turnstile, free) to keep spam out of the submissions table.
- Push the repo to GitHub (private) so the work isn't only on this VPS.

## 14. Phased plan

**Phase 1: make it live (next)**
1. Push the repo to GitHub; nightly D1 backup.
2. Buy the domain; switch the site to Cloudflare, reading from D1; forms working; Turnstile; analytics; Search Console.
3. Privacy, terms and credits pages.
4. Schedule the agent in dry mode → review two runs → switch to live; wire the Telegram summary.

**Phase 2: guides first**
5. Question bank + question-led runs + relevance check.
6. Guide template, quality bar, 24 h stop window; topic × place hub pages.
7. `DESIGN.md` + generated cover cards (the image default).

**Phase 3: events and email**
8. Events table, organiser ICS feeds, event submit form, `/events` by city and date, daily expiry job.
9. Newsletter service connected, weekly digest drafted by the agent.

**Phase 4: images and upkeep**
10. Openly licensed image search (Commons/Openverse) with licence records, R2 storage and the branding recipe.
11. Link checker, 6-month re-verification, guide refresh.

**Phase 5: revenue (when asked for)**
12. Open dataset + business API keys; Stripe Payment Links or a merchant of record; research requests.

## 15. Decisions for Ivan

1. **Domain:** which name? It blocks phase 1.
2. **Guides:** keep fully automatic, or a 24 h stop window with a Telegram preview (recommended)?
3. **Images:** agree that the agent never copies images from sources, and that generated cover cards are the default?
4. **Newsletter service:** Buttondown or MailerLite (or another)?
5. **Scope:** stay Asia-only, or include global events and guides? The brief says Asia; the request mentions "overall".
6. **GitHub:** which repository to push to (the old `alohazen/openature-site`, or a new private one)?
