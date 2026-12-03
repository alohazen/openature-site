# OPENATURE
## Product vision, manifesto, information architecture and business strategy

**Document type:** Master product brief and implementation instructions for Gemini Neo  
**Version:** 0.1 — 30 November 2026  
**Language:** English  
**Status:** Strategic working brief; proposed decisions are subject to founder approval and customer validation.

---

## 1. Instructions to the agent

Act as Openature's product strategist, UX architect, editorial designer and implementation partner. Use this brief as the working product context. The immediate goal is to design a coherent, credible public discovery platform and its underlying sustainability intelligence system, not to build every future feature at once.

- Preserve the name **Openature**, the manifesto, and the six core ecosystem pillars defined below.
- Start with a sitemap, responsive page architecture, reusable components and a data model. If an existing codebase is available, inspect it before changing anything; preserve useful existing functionality and brand assets.
- Implement the public discovery MVP first, alongside a minimal internal data-management workflow and a B2B research inquiry path. Use realistic, clearly labeled sample data when verified records are unavailable.
- Make the website feel like an editorial discovery platform, not a corporate ESG dashboard, generic AI directory, or e-commerce store.
- Distinguish verified facts, self-reported claims, editorial judgments, and proposed features. Never invent environmental impact, customer testimonials, partnerships, certifications, prices, or adoption metrics.
- Do not add payment processing, direct database exposure, automated mass scraping, or production MCP access without reviewing requirements, licensing, security, and operational readiness.
- Treat the proposed design and monetization choices as hypotheses. Flag important conflicts, gaps, and trade-offs rather than silently redesigning the strategy.

## 2. Product definition

**Openature is a discovery and intelligence platform for the sustainable economy.** It connects people with sustainable businesses, places, experiences, communities, practical knowledge, and the people behind them. It helps organizations find relevant suppliers, partners, innovations, experts, and actionable opportunities.

**Brand line:** Discover a better way to live and do business.

**Public-facing proposition:** Explore a world of more conscious living, meaningful experiences, and positive change.

**B2B proposition:** Find the right sustainability partners, suppliers and solutions with source-linked regional intelligence.

**Long-term ambition:** Become a trusted intelligence layer for the sustainable economy, beginning with Southeast Asia and expanding only when coverage and demand justify it.

**Core principle:** One research engine and one connected database support multiple products: a public discovery platform, editorial media, paid research, professional intelligence, and eventually data access for other software and AI agents.

### The problem

Sustainability knowledge is fragmented across reports, exhibitions, social media, local businesses, research papers, community initiatives and personal networks. Much of it is difficult to search, compare, verify or act on. Individuals struggle to find credible ways to participate. Organizations spend time finding relevant suppliers and partners, often without consistent evidence or local context.

### The solution

Discover → Understand → Connect → Act → Learn. Openature turns fragmented information into structured, source-linked profiles, meaningful editorial stories, relevant recommendations and practical opportunities. It links entities to one another instead of treating each record as an isolated listing.

### What Openature is not

Not a certification authority, carbon accounting platform, universal ESG rating system, generic news aggregator, unmoderated social network, or immediate transactional marketplace. Do not equate being listed with being independently certified sustainable.

---

## 3. Manifesto — a foundational brand artifact

**Proposed canonical manifesto.** Preserve a dedicated `/manifesto` page and link to it from the main navigation, homepage and footer. Use excerpts for brand communications; do not silently replace the full text with sales copy.

### A better way to belong to the world

We are part of nature, not apart from it.

The food we eat, the things we make, the places we inhabit and the choices we make every day are connected to living systems and to the people who care for them. Yet those connections are often invisible. We believe they deserve to be seen, understood and strengthened.

Across the world, people are already finding better ways to live and work. Farmers are restoring soil. Designers are rethinking waste. Communities are protecting forests and rivers. Entrepreneurs are building businesses around care rather than extraction. Educators are helping the next generation see the natural world with curiosity and respect.

Many of these stories remain scattered, overlooked or difficult to discover. Openature exists to bring them closer together.

We believe sustainability is not a label, a trend or a perfect lifestyle. It is an ongoing practice of paying attention to consequences, learning from evidence, and making choices that respect both people and the planet. Progress begins not with perfection, but with an honest willingness to do better.

We value the knowledge of local communities as well as scientific research. We believe that technology should make meaningful knowledge more accessible, not replace the relationships and lived experience behind it. We want to make it easier to discover, learn, participate, collaborate and create.

We are interested in what works, what does not, and what can be improved. We will ask questions, show our sources, acknowledge uncertainty and make room for different perspectives. We will not confuse a beautiful story with proof of environmental impact.

We believe businesses can be part of the solution when their actions, not only their intentions, create lasting value for people and the ecosystems they depend on. We will celebrate thoughtful design, responsible innovation, community resilience, and practical alternatives to wasteful systems.

Openature is an invitation to explore with curiosity, act with care and build with responsibility.

A better future is not something we wait for. It is something we learn to make together.

**Stay curious. Stay connected. Live with care.**

### Editorial commitments derived from the manifesto

1. **Interconnection:** Show relationships between people, places, products and ecosystems.
2. **Care:** Respect communities, biodiversity, cultural knowledge and human dignity.
3. **Evidence:** Link sources, distinguish claims from facts and correct errors transparently.
4. **Practical progress:** Highlight usable actions and real-world solutions without demanding perfection.
5. **Local knowledge:** Give local practitioners and communities appropriate credit and visibility.
6. **Openness:** Make core discovery accessible; explain how paid services support the work.
7. **Accountability:** Disclose commercial relationships and avoid pay-to-rank editorial results.

---

## 4. The six ecosystem pillars

These pillars are entity-oriented navigation, not interchangeable topic tags. Each should have a landing page, searchable index, filters and detail pages. Entities may appear in multiple contexts through relationships, without duplicating their canonical records.

| Pillar | Definition | Examples | Commercial application |
|---|---|---|---|
| Businesses | Organizations, brands, suppliers, social enterprises and innovators | Circular packaging, regenerative food, biomaterials | Supplier discovery, sourcing, market intelligence |
| People | Founders, researchers, practitioners, educators, designers and experts | Conservationists, farmers, sustainability professionals | Expert discovery, interviews, partnerships |
| Places | Physical locations that enable discovery or participation | Farms, eco-spaces, nature reserves, responsible hospitality | Destination research, referrals, experiences |
| Communities | Groups, networks, NGOs and collective initiatives | Reforestation groups, local cooperatives, volunteer networks | Partnerships, community programs |
| Experiences | Time-bound or bookable opportunities to learn and participate | Festivals, workshops, farm tours, volunteering | Referrals, bookings, corporate programs |
| Knowledge | Editorial and evidence-based resources | Reports, guides, case studies, research, interviews | Premium reports, professional research and licensing |

Supporting entities: products and solutions, projects and initiatives, events, topics, geographic regions, opportunities, sources and relationships. They may have their own detail pages when useful, without becoming additional top-level navigation by default.

## 5. Topic taxonomy

Topics are a second discovery axis across all six pillars. Use controlled tags and aliases in English, Thai and Vietnamese where supported. Do not create a separate record for a synonym. Each topic should eventually have a definition, related topics, relevant entities and evidence-linked resources.

| Domain | Initial subtopics |
|---|---|
| Circular economy | Zero waste, reuse, repair, upcycling, recycling, waste prevention, food rescue |
| Food and agriculture | Organic farming, permaculture, regenerative agriculture, agroforestry, soil health, food waste |
| Materials and design | Biomaterials, sustainable packaging, circular design, responsible production, traditional craftsmanship |
| Nature and biodiversity | Conservation, reforestation, ecological restoration, wildlife protection, water ecosystems |
| Sustainable living | Conscious consumption, ethical products, low-impact daily practices, wellbeing in nature |
| Architecture and hospitality | Responsible tourism, eco-stays, green buildings, local procurement, regenerative spaces |
| Education | Environmental literacy, experiential learning, workshops, research and knowledge sharing |
| Community development | Social enterprises, local economies, volunteering, community resilience |
| Climate and technology | Clean energy, water management, climate adaptation, climate innovation, emissions reduction |
| Business and governance | Sustainable procurement, ESG, impact measurement, transparency, responsible supply chains |

**Launch focus:** circular economy, food/agriculture, sustainable hospitality, local communities and nature-based experiences in Thailand. Preserve all domains in the architecture, but publish only where data quality and editorial capacity permit.

---

## 6. Information architecture and navigation

### Primary navigation — proposed

Use a compact header to avoid overwhelming visitors. The six pillars must all be accessible through a clearly labeled Discover menu. Manifesto must remain visible in primary navigation, not hidden only in the footer.

```text
OPENATURE (logo → Home)
├── Discover (mega menu / mobile accordion)
│   ├── Businesses
│   ├── People
│   ├── Places
│   ├── Communities
│   ├── Experiences
│   └── Knowledge
├── Topics
├── Journal
├── For Business
├── Manifesto
├── Search (global)
└── Join / Subscribe (CTA)
```

On desktop use a compact accessible header with one expandable Discover menu. On mobile use a full-height or conventional accessible menu, visible search entry, and straightforward back navigation. Do not require account creation for public discovery.

**Important distinction:** Knowledge is the resource library, including reports, guides and reference material. Journal is the chronological editorial publication, including stories, interviews and observations. Both use a shared content model and can cross-link; avoid duplicate article pages.

### Proposed route map

| Route | Purpose |
|---|---|
| `/` | Homepage and curated entry into the ecosystem |
| `/discover` | Cross-category browse, search and discovery |
| `/businesses`, `/businesses/[slug]` | Organizations and business profiles |
| `/people`, `/people/[slug]` | Professional profiles and connected work |
| `/places`, `/places/[slug]` | Physical places, practical visit details, optional map |
| `/communities`, `/communities/[slug]` | Groups and community initiatives |
| `/experiences`, `/experiences/[slug]` | Activities and events, dates and participation details |
| `/knowledge`, `/knowledge/[slug]` | Resources, reports and guides |
| `/topics`, `/topics/[slug]` | Thematic exploration across pillars |
| `/journal`, `/journal/[slug]` | Editorial stories and interviews |
| `/projects/[slug]`, `/solutions/[slug]` | Supporting detail pages when useful |
| `/regions/[slug]` | Geographic ecosystem landing pages, e.g. Thailand |
| `/search` | Unified results, with filters and relevant snippets |
| `/for-business` | B2B overview and conversion path |
| `/for-business/research` | Custom intelligence offer and inquiry form |
| `/for-business/intelligence` | Professional product preview or waitlist |
| `/for-business/data` | Future API/MCP access; clearly indicate availability |
| `/manifesto` | Full manifesto and guiding principles |
| `/about` | Mission, team (only verified), methodology links |
| `/methodology` | Curation, verification, sources and commercial disclosure |
| `/submit` | Nominate an organization, project, experience or correction |
| `/contact` | Inquiries and contact |
| `/privacy`, `/terms` | Policy pages reviewed before production |
| `/app/*` | Future authenticated professional workspace |
| `/admin/*` | Private editorial and research administration |

### Footer

Discovery links; Manifesto; About; Methodology; Submit a project; Corrections; For Business; Contact; newsletter; social links if established; privacy and terms. Include source/affiliate disclosure where applicable. Never invent social accounts.

---

## 7. Page requirements

### Home

Design the homepage as a curated editorial gateway rather than a collection of every possible feature.

1. Hero: brand proposition, search or Explore CTA, restrained authentic imagery, secondary link to Manifesto.
2. Six pillars: visually distinct discovery entry points.
3. Featured stories and projects: source-linked curated selections, clearly distinguish editorial features from paid placement.
4. Explore by topic: initial priority themes.
5. Explore by place: Thailand and relevant regional pages; show only meaningful coverage.
6. Upcoming experiences: real dates, locations, organizer and source; no fictional listings.
7. From our research: reports and ecosystem maps, including curated SX2026 and 4P’s research collections once verified.
8. Manifesto excerpt and full-page link.
9. For Business: explain research outcomes with a sample deliverable and Request research CTA.
10. Newsletter and contribution CTA.

Suggested homepage hero copy: **Discover a better way to live and do business.** Supporting copy: Explore the people, places and ideas shaping a more sustainable world.

### Directory pages (six pillars)

Page introduction, search, relevant filters, curated highlights, result count, consistent cards, pagination or incremental loading, empty and error states, and a submission/correction path. Support sorting by relevance, freshness or name. Never imply popularity unless the underlying metric and timeframe are known.

Common filters: geography, topic, entity type, source/verification state where meaningful. Specialized filters: supplier product type and service region; person expertise; place accessibility and activities; experience date, cost and format; knowledge type and publication date. Show dates and prices only when sourced.

### Profile and detail pages

Include title, short factual overview, relevant imagery with appropriate rights, location and topics, what the entity does, concrete projects or practices, evidence and sources, related people/organizations/places/experiences, last reviewed date, official contact or participation link, and correction CTA. Separate self-reported claims from independently supported outcomes. Do not publish personal contact details without an appropriate basis.

Places and experiences should include practical visit or participation details, accessibility where known, and external booking/organizer links. For past events, clearly label the archive; do not display an active booking CTA.

### Topic and region pages

Explain the topic or regional ecosystem, summarize current insights, surface related entities across all pillars, provide credible sources, and offer related research. Use a map only when geospatial records are sufficiently precise and it improves discovery.

### Journal and knowledge

Journal: editorial features, interviews, field stories and curated insights. Knowledge: reports, guides, methods and research collections. Include author, publication date, last update, sources, related entities, and disclosure when needed. Link to original documents instead of reproducing copyrighted reports without permission.

### For Business

Lead with customer outcomes: discover suppliers, map markets, find relevant partners and monitor emerging solutions. Include example requests, sample deliverables, research methodology, starting offer or quote request, and an inquiry form. Do not present unvalidated subscriptions as available products. Form fields: work email, organization, region, research objective, desired output, optional timeframe/budget, consent/privacy notice. Avoid unnecessary friction.

### Manifesto / About / Methodology

Manifesto is a standalone editorial reading experience with the complete approved text. About explains who we are, what we do and why; no fabricated team profiles. Methodology explains what inclusion means, source quality, verification, corrections, paid placement policy and limitations.

### Submit / contribute

Accept nominations from businesses, communities and readers with name, URL, entity type, location, description, sources and optional professional contact. Queue submissions for review; never publish automatically or treat submissions as verified.

---

## 8. Brand and UX direction

The design should express curiosity, openness, editorial quality and respect for nature. Use thoughtful photography of real people, materials, landscapes and everyday practices; avoid generic green leaf graphics and stock sustainability clichés. Do not imply a photograph depicts a specific listed entity unless it is sourced as such.

- Proposed palette: warm off-white, charcoal, deep forest green, restrained earthy accents. Final palette, typography and logo require founder approval or existing brand guidelines.
- Editorial typography, generous whitespace, clear hierarchy, restrained motion, consistent image ratios, strong readable contrast.
- Reusable components: header, Discover menu, global search, entity cards, article cards, topic chips, region cards, source list, evidence state, related entity block, filter panel, inquiry form, newsletter form and footer.
- Responsive mobile-first layouts; keyboard navigation, visible focus, accessible labels, semantic structure, alt text, reduced-motion support and WCAG 2.2 AA as the proposed accessibility target.
- Avoid misleading sustainability scores, decorative green trust badges, fake statistics, intrusive overlays and over-designed dashboard aesthetics on public pages.

## 9. Audiences, market fit and business hypotheses

| Audience | Job to be done | Initial product |
|---|---|---|
| Hospitality groups, hotels, restaurants | Identify local suppliers, waste-reduction solutions, experiences and partners | Custom research and verified supplier shortlist |
| Corporate procurement / sustainability teams | Find relevant solutions and implementation partners | Market mapping, sourcing intelligence |
| Consultancies / research agencies | Reduce time spent locating and validating regional data | Research projects, later subscription/data licensing |
| Investors / accelerators | Discover emerging companies and innovations | Sector landscapes, scouting |
| Sustainable businesses | Find buyers, partners and visibility | Editorial discovery, research and later disclosed promotion |
| Event organizers / educators | Find speakers, communities and programs | Curated discovery and research |
| Individuals / travelers | Find meaningful places, practices, products and experiences | Free public discovery and newsletter |

**Initial wedge (hypothesis):** sustainable hospitality and procurement in Thailand, with Northern Thailand as a practical area for field research. Expand to Vietnam and wider Southeast Asia after evidence of demand and adequate coverage.

**Example customer request:** Find relevant Thailand-based suppliers and community partners for a hotel seeking plastic-free packaging, local organic food, food-waste solutions and meaningful guest experiences.

**Deliverable:** a source-linked shortlist with location, solution, contact/official URL, relevance, evidence, commercial fit, uncertainties and next steps. Provide a human-reviewed output, not a raw AI-generated list.

Competitive reference points from prior discussion (recheck before using in external material): Good On You (ratings/data/API), Eco-Business (media and intelligence), StartUs Insights (innovation scouting), Material ConneXion (materials intelligence), ClimateTech Navigator (data/API/MCP), The Matcha Initiative (supplier directory), ClimateVest (regional investment intelligence). They indicate established product categories, not proof that Openature has market fit.

## 10. Revenue model and launch offers

| Product | Offer | Proposed price hypothesis (USD) | Release priority |
|---|---|---|---|
| Openature Research | Custom supplier shortlists, ecosystem mapping, market scans, partnership research | $250–2,000/project | First: sell manually |
| Openature Intelligence | Professional search, saved queries, monitoring, exports, briefings | $49–299/month | After repeat demand |
| Openature Data | Licensed structured data, REST API, authenticated MCP, integrations | $99–999+/month | After repeat usage and rights validation |
| Openature Discover | Booking/referral commissions, clearly disclosed sponsorships, promoted listings | Contract / commission based | Later, when audience and partners justify it |

These are experimental price ranges, not validated prices or revenue forecasts. Initial payments can be arranged through a legally eligible invoicing/payment setup; do not assume Stripe approval, company registration, banking eligibility, or cross-border payout availability. Confirm these before integration.

**Validation:** interview 15–20 relevant buyers; ask about a recent sourcing/research task, current workflow, costs, frustration and budget owner. Offer a paid pilot with concrete scope and sample output. Track conversion, delivery cost, time saved, quality, repeat requests and successful matches. Only build self-serve subscriptions or API access once actual usage supports them.

**First offer concept:** Thailand Sustainable Supplier & Innovation Scan. A tailored research brief plus a structured shortlist. Publish a smaller public sample and invite qualified teams to request their own scan. Do not guarantee supplier performance or introductions without agreement.

---

## 11. Data model: one connected knowledge base

Start with relational PostgreSQL and an explicit relationship table. A dedicated graph database is not required for the MVP. Add semantic search (e.g. pgvector) after baseline structured and full-text search works.

| Entity / table | Core fields |
|---|---|
| `entities` | UUID, type, canonical name, slug, summary, country/region, status, language, created/updated timestamps |
| `organizations` | entity_id, organization type, official URL, mission, business model, service areas |
| `people` | entity_id, public professional role, expertise, official professional links |
| `places` | entity_id, geographic coordinates if known, address, visit information |
| `communities` | entity_id, focus, region, participation details |
| `experiences` | entity_id, organizer, dates/timezone, format, price/currency if known, official registration URL |
| `projects` / `solutions` | entity_id, problem, approach, lifecycle status, participants, applicability |
| `knowledge_items` | entity_id, resource type, author, date, official source URL, access rights |
| `editorial_posts` | title, slug, content, author, publication status, disclosure, date |
| `topics` / `entity_topics` | controlled terms, aliases, hierarchy, entity mapping |
| `regions` | country, region, locality, geographic hierarchy |
| `relationships` | source entity, relationship type, target entity, evidence, valid dates, review status |
| `sources` | URL, publisher, publication date, accessed date, source type, usage/redistribution rights |
| `claims` | entity, claim text/value, unit, source, claim type, verification status, scope, date |
| `submissions` / `review_queue` | source, proposed changes, reviewer, status, notes |
| `opportunities` | opportunity type, requirements, issuer, dates, geography, evidence |
| `research_requests` | customer objective, scope, status, private deliverables, access restrictions |
| `accounts` / `entitlements` | authenticated customer, plan, roles, quotas; later |

Avoid collecting unnecessary personal data. Customer requests and private research must be access-controlled and excluded from public or reusable data unless independently permitted and non-confidential. Store provenance at claim level wherever feasible, not just at profile level.

**Relationship examples:** founded_by, operates_in, presented_at, developed, supplies, partners_with, hosts, researches, supports, documented_by, located_in, related_to. Each relationship should have evidence when making factual assertions. Separate suggested partnerships from documented existing partnerships.

**Evidence states:** unreviewed; source-reported; corroborated; independently verified (only with defined criteria); disputed; outdated. Track source freshness separately. Inclusion does not certify sustainability. Maintain a change log and correction mechanism.

## 12. VPS, research pipeline and data access

### Proposed architecture

```text
Reports / websites / events / public research / submissions
                         ↓
              ingestion and extraction workers
                         ↓
        normalization → deduplication → source review
                         ↓
       PostgreSQL + source metadata + relationship graph
                         ↓
              application/service access layer
                ┌────────┼───────────┐
           public web  internal ops  paid intelligence
                                      ↓
                           REST API / MCP (later)
                                      ↓
                       customer systems and AI assistants
```

### Suggested stack (not mandatory)

- VPS and Docker for early text-oriented backend services; choose resource sizing after measuring workloads. Do not assume the existing server can support unlimited ingestion, AI workloads or customer traffic.
- PostgreSQL with full-text search, optionally pgvector; managed database may be considered if backup and operational reliability outweigh self-hosting savings.
- Python workers, queues/scheduled jobs, FastAPI or existing compatible backend. SvelteKit is a candidate for public web UI; Next.js is an alternative if the existing environment favors it.
- Private S3-compatible object storage for permitted source snapshots and private deliverables. Store links and extracted factual metadata where full-document storage is not appropriate.
- HTTPS, secrets in environment/secret store, scoped roles, isolated internal database, firewall, encrypted off-site backups and tested restores, monitoring and retention policy.

### Research engine workflow

1. Discover authoritative sources in relevant languages and regions; respect access restrictions and terms.
2. Extract entities, relationships and claims with source URLs and dates. Preserve original-language names and useful aliases.
3. Normalize categories, locations and units; flag duplicates and uncertain entity matches.
4. Verify important fields against source evidence; human review for high-impact or ambiguous claims.
5. Publish approved records and approved evidence summaries; update freshness and revision history.
6. Reuse approved information in search, editorial content and paid reports. Store private customer material separately.
7. Schedule refreshes by source volatility; remove or correct records when appropriate.

### How businesses connect to Openature

Customers do not receive direct PostgreSQL credentials. Provide a secure service layer with authenticated and authorized access. Early access can be entirely manual: research intake → structured query and analysis → human-reviewed PDF/CSV/XLSX or email delivery. Later offer self-service search, exports and integrations.

Proposed future REST endpoints: `GET /v1/entities`, `GET /v1/entities/{id}`, `GET /v1/entities/{id}/relationships`, `GET /v1/topics`, `POST /v1/search`, `POST /v1/research-requests`. Define schemas, pagination, evidence fields, versioning, entitlements and rate limits before production.

Proposed MCP tools: `search_entities`, `get_entity_profile`, `find_suppliers`, `explore_relationships`, `search_knowledge`, `get_source_evidence`. Return structured data with source attribution, freshness and uncertainty. Use scoped authentication, least privilege, quota enforcement and audit logs. Treat retrieved source content as untrusted data. Do not expose internal notes, private research, secrets or restricted source material.

## 13. Research collections and initial seed data

Previous Openature work includes analysis of the 4P’s Corporation 2025 Sustainability Report and the Sustainability EXPO 2026 in Bangkok (6–15 November, as identified in prior research). The prior discussion described a 4P’s research workbook and an SX2026 workbook covering businesses, projects, people, terms and activity formats.

Use these datasets as **research leads**, not a pre-certified database. Reopen actual workbooks and original sources when available; confirm event year, deduplicate and review claims before publishing. The current brief summarizes prior discussion; it does not independently audit the underlying workbook rows.

Illustrative collections: sustainable design and biomaterials in Thailand; local circular economy; food-waste innovation; regenerative agriculture in Vietnam; nature education and workshops; Northern Thailand conservation projects. Candidate examples from the earlier work include HILLKOFF, Patom Organic Living, PiLeatha, BINKS, Sokfarm, TONTOTON and Chiang Dao conservation initiatives. Verify current names, locations, practices and participation details from primary sources.

Prior research source entry points: https://www.sustainabilityexpo.com/ and the original 4P’s report. Do not fabricate links, reach metrics or full participant coverage. If using event statistics, record their definition, source, year and measurement scope.

## 14. Marketing and growth system

The research process should generate the marketing assets rather than requiring unrelated daily content production.

**Research → structured records → editorial story/report → distribution → qualified inquiry → paid research → non-confidential reusable knowledge → improved discovery.**

| Channel | Content | Desired action |
|---|---|---|
| SEO and regional landing pages | Searchable profiles, topic guides, supplier landscapes | Discover, subscribe, request research |
| LinkedIn | B2B insights, market maps, procurement and innovation findings | Start a relevant business conversation |
| Instagram / short video | Field stories, makers, places, practical ideas | Explore the site or subscribe |
| Newsletter | Curated regional discoveries, research and experiences | Return, share, inquire |
| Events / field partnerships | Interviews, original research, community relationships | Build trust and discover sources |
| Direct outreach | Relevant sample report and a clearly scoped paid pilot | Qualified buyer conversation |

First campaign: a public sample of a Thailand sustainable business and innovation landscape, followed by a professional, source-linked edition tailored to a specific buyer. Avoid claiming an exhaustive market map until coverage is demonstrated.

Editorial independence: sponsored content and affiliate relationships must be disclosed. Payment cannot purchase an unqualified sustainability endorsement. Preserve correction rights and avoid copying full articles, reports or images without permission.

## 15. MVP, release phases and prioritization

### Phase 1 — first 30 days: validate and establish the foundation

Public responsive landing page, manifesto, basic six-pillar navigation, directory/profile template, journal/knowledge template, methodology, research inquiry and submission form. Internal import/review workflow, minimal PostgreSQL schema, source tracking, basic search. Conduct buyer interviews and offer paid research pilots manually.

### Phase 2 — days 31–60: expand useful coverage

Publish approved records and research collections; add topic and region pages, improved filters, editorial workflows, newsletter, relationship discovery and scheduled refreshes. Improve data quality and research turnaround based on paid pilot feedback.

### Phase 3 — days 61–90: test repeatable intelligence

If customers return and pay repeatedly, pilot professional search, exports, saved queries and recurring briefings. Consider an authenticated REST/MCP integration only when customers ask for programmatic access and rights, security and monitoring are ready.

### Explicitly out of scope for the initial MVP

Full marketplace with transactions, social networking, complex AI chat UI, proprietary sustainability scores, automated ranking of businesses, mass collection of personal contacts, multilingual coverage of every page, enterprise-grade APIs, full graph visualization and a native mobile app.

### Proposed targets, not forecasts

15–20 buyer interviews, three paid research pilots, and evidence of repeat customer demand before prioritizing subscription development. Data volume is secondary: aim for enough approved, relevant entities to fulfill real research requests. The earlier strategy discussed 500 then 1,500 entities as directional targets; quality and coverage of customer needs take precedence.

## 16. Success metrics and acceptance criteria

**North-star hypothesis:** useful, evidence-backed connections and research outcomes. Track successful matches or actionable decisions rather than treating page views or record count as proof of impact.

Public metrics: qualified discovery sessions, searches with useful results, outbound participation clicks, newsletter signups, repeat visitors. B2B: qualified inquiries, paid pilot conversion, research turnaround, gross margin, repeat requests, customer-reported time saved and relevant matches. Data: evidence coverage, freshness, duplicates, corrections and review backlog. Define each metric and obtain appropriate consent before analytics collection.

MVP acceptance checklist:

- [ ] Homepage clearly explains both discovery and the B2B research proposition without confusing them.
- [ ] All six pillars are navigable; Manifesto is visible in main navigation and has a complete dedicated page.
- [ ] Public entity and content pages have consistent, accessible responsive templates and source links.
- [ ] Global search and core filters return meaningful results; empty/loading/error states work.
- [ ] Journal and Knowledge are distinguishable, with canonical URLs and no duplicate content.
- [ ] Research inquiry and contribution forms work, validate inputs and have an appropriate privacy notice.
- [ ] Administrative review and publishing workflows prevent unapproved submissions from becoming public.
- [ ] Sample data is clearly labeled or replaced by reviewed data; no fabricated impact metrics or endorsements.
- [ ] Internal database and private customer records are not publicly accessible; backups and restores are tested before production.
- [ ] Pricing/availability of future services is accurately labeled; no inactive paid API is sold as live.
- [ ] Core pages have titles, descriptions, canonical URLs, crawlable content and a sitemap where appropriate.
- [ ] Accessibility and mobile/desktop usability are tested against the proposed criteria.

## 17. Requested next deliverables from Gemini Neo

1. Confirm the product interpretation in a short summary, noting conflicts or assumptions.
2. Produce a sitemap and responsive navigation plan using Section 6.
3. Design the homepage, Discover index, representative directory/profile pair, Journal/Knowledge, Manifesto and For Business pages using a shared design system.
4. Define the reusable component inventory and MVP data schema; map UI components to real data fields.
5. Propose an implementation sequence for the existing repository or a new project if none exists. Separate frontend, database, admin and integrations.
6. Produce or implement the smallest coherent public MVP with a working research inquiry path. Report what is implemented, mocked, blocked or deferred.
7. Recommend the next validation experiment rather than adding speculative functionality.

## 18. Decision register and open questions

**Established project direction in the discussion:** Openature name; sustainability discovery and intelligence; six pillars; manifesto as a foundational asset; use of research to build a connected database; potential commercial data extraction and delivery for businesses.

**Proposed choices, not founder-approved facts:** English-first initial website, menu labels and route structure, brand line and visual direction, canonical manifesto draft, Thailand/hospitality as the first B2B wedge, technical stack, pricing ranges and 90-day milestones.

**Open questions:** existing domain/repository and brand assets; legal entity and payment eligibility; initial source dataset access and licensing; target buyer segment and paid-pilot scope; research capacity; preferred geographic/language coverage; editorial governance and data retention; deployment budget and VPS resource availability.

**Do not resolve these by fabrication.** Use reversible defaults for design exploration, and document decisions that require confirmation before production.

---

**Guiding principle:** Every research project should create immediate value for its audience or customer while responsibly improving the knowledge base for the next person. The goal is not to collect the most data, but to make relevant knowledge easier to find, trust and act on.
