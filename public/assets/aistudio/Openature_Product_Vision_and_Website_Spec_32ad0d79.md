# OPENATURE — Product Vision & Website Implementation Brief

**Version:** 0.1 · 25 November 2026  
**Audience:** AI website-building agent, product designer, engineer, content researcher  
**Status:** Founder-approved product direction; implementation details in this brief are proposed defaults, not validated requirements.  
**Companion source:** `Openature_4Ps_Sustainability_Research.xlsx` (attach alongside this document).  
**Brand:** Openature · **Explore. Connect. Contribute.**  
**Product principle:** Think globally. Connect locally. Act together.

---

## 1. Instructions to the implementing agent

Build Openature as a responsive, location-based discovery platform for local sustainability practices, community initiatives, and real-world participation. Its future second side is an organizer platform for publishing and managing activities globally. Do not reduce the project to a travel blog, a green-business directory, a generic social network, or a donation marketplace.

Read this document and the accompanying workbook before implementation. Treat the product vision below as the source of truth for purpose and scope. Inspect any existing repository, stack, design assets, and database before selecting technologies or changing architecture. Reuse working components when possible. Start with the discovery-first MVP, but design stable relationships so the organizer tools can be added without rebuilding the data model.

Use the workbook as a research and editorial seed, not as a live event feed. Never invent actual event dates, organizer contacts, verification badges, registrations, attendance, or environmental results. Sample content must be visibly marked as demo content and segregated from the public production dataset. Public production listings require a review workflow. Where information is missing, show an honest empty state or omit the field rather than fabricating details.

Deliver a usable website, not just static screenshots: working navigation, filters, detail routes, connected records, responsive layouts, search, source references, and clear participation paths. Implement incrementally and test the primary user journey. Keep secrets server-side; do not provision paid services or publish publicly without the owner's authorization. Record assumptions, implementation decisions, known gaps, and setup instructions in the repository.

## 2. Founder vision and philosophy

Openature is a global discovery and participation platform for local sustainability, conscious living, and collective action. It helps residents and travelers discover what people are doing in a town, learn how those practices work, connect with the people responsible, and contribute their time and effort toward a cleaner, healthier, more connected world.

The fundamental idea is to become an active participant in a place, rather than only a consumer of it. A person visiting a city should be able to discover a beach cleanup, local waste-collection initiative, community garden, tree-planting project, educational workshop, or other opportunity; learn its purpose; find the organizer; understand how and when to join; and take part in a responsible way.

**Mission:** To make meaningful contribution accessible to everyone, everywhere.

**Vision:** A world where people feel connected to nature, to local communities, and to one another — not only through awareness, but through action.

**Purpose:** Help people discover, learn, connect, and contribute wherever life takes them.

**Philosophy:** Oneness, interconnectedness, compassion, less ego-centered behavior, mutual respect, collective responsibility, gratitude, and practical care for Earth. Translate these values into actions, not spiritual requirements or moral judgments. People of all backgrounds, beliefs, nationalities, ages (subject to activity eligibility), and abilities should feel welcome.

- From consumption to contribution.
- From individualism to collective responsibility.
- From passive tourism to meaningful participation.
- From environmental awareness to environmental action.
- From strangers to connected communities.

Openature should support existing local communities rather than replace them, extract their stories without permission, or imply that visitors are rescuing them. Local organizers retain control over their activities, knowledge, safety rules, and community relationships.

**Brand positioning:** One Earth. Many ways to care.

## 3. Problem, audience and product promise

### Problems to validate

These are product hypotheses, not findings from user interviews: opportunities are fragmented across social posts, informal groups, NGO websites, business pages, and municipal announcements; newcomers may not know which initiatives are active, who to contact, which languages are supported, or whether visitors are welcome; small organizers may struggle to reach interested participants; learning about sustainability does not always lead to a practical next step.

### Audiences

| Audience | Job to be done | Value delivered |
|---|---|---|
| Residents | Find meaningful ways to contribute near home and build ongoing relationships | Local calendar, recurring opportunities, relevant organizations |
| Travelers / digital nomads | Engage respectfully with a destination beyond sightseeing | City discovery, practical requirements, language and contact details |
| Learners / families | Understand a practice through hands-on education | Workshops, tours, accessible practice guides |
| Volunteers | Find opportunities matching interests, availability, skills and ability | Clear eligibility, schedule, location, participation instructions |
| Community organizers / individuals | Reach the right people and coordinate activities | Discoverable profiles and events; later self-service tools |
| NGOs, responsible businesses, farms, schools | Share practices, recruit volunteers or invite learners | Organization pages, programs, partnerships, education listings |
| Municipalities / public institutions | Make local public initiatives easier to discover | Official event sources and public participation channels; later dashboards |

The platform is useful even if the visitor never creates an account. Participation is not limited to tourists, commercial experiences, or formal organizations.

### Value proposition

For people who care about their surroundings, Openature connects the knowledge of sustainable practices with the practical opportunity to participate locally. For organizers, it creates a discoverable, trustworthy place to share their work and connect with people who want to help.

## 4. Product loop and ecosystem

```mermaid
flowchart TD
  A[Choose a city or explore a topic] --> B[Discover practices, events and organizations]
  B --> C[Understand the activity, purpose and requirements]
  C --> D[Contact organizer or follow official registration]
  D --> E[Learn or participate in real life]
  E --> F[Optional reflection or organizer-confirmed contribution]
  F --> G[Return, discover and participate again]
  H[Organizer or editor] --> I[Submit or curate an initiative]
  I --> J[Review, verify and publish]
  J --> B
```

Three complementary roles: **participants**, **organizers** (including individuals and community groups), and **institutions** (NGOs, businesses, schools, governments). Openature provides discovery, data quality, connections, and eventually coordination; the real-world activity belongs to the organizer.

## 5. Public information architecture

Use straightforward action-oriented navigation. A suggested desktop header: **Explore · Events · Practices · Organizations · About** plus city selector and an unobtrusive **List an initiative** action. Mobile: compact header and accessible navigation; prioritize Explore, Events and saved items once saving exists. Community, My Contribution, and Organize become full destinations later, not empty navigation tabs at launch.

| Area | Purpose | Suggested route |
|---|---|---|
| Home | Explain the mission, select a destination, discover categories and real opportunities | `/` |
| Explore | Browse cities and local results, optionally map/list | `/explore` |
| City hub | Local practices, upcoming verified events, organizations and relevant stories | `/explore/[country]/[city]` |
| Events | Upcoming activities, date filters and recurring schedules | `/events` |
| Event detail | What, why, where, when, eligibility, organizer and join instructions | `/events/[slug]` |
| Practices | Learn what sustainable practices mean and how to take part | `/practices` |
| Practice detail | Learning guide, local examples, related organizations and events | `/practices/[slug]` |
| Organizations | Discover groups, businesses, municipalities and other initiatives | `/organizations` |
| Organization detail | Mission, activities, locations, public contact and official sources | `/organizations/[slug]` |
| About | Manifesto, editorial policy, inclusion, corrections and impact philosophy | `/about` |
| Submit | Suggest a listing, update, event or organization | `/submit` |
| Saved / profile | Bookmarks; later contribution history | `/saved`, `/account` (optional MVP) |
| Community / people | Opt-in public organizer profiles and community connections | `/community` (later) |
| Organize | Organization dashboard, event editing and participant coordination | `/organize` (phase 2) |
| Admin | Private review queue, content management and source checks | `/admin` |

Keep meaningful filter state in URLs where practical; make detail pages directly shareable. Support city names with local-language variants. Use list views as the accessible alternative to maps. Don't prompt for precise location by default: users can select any city manually.

## 6. Website screens and UX requirements

### Home

- Headline candidate: **Make a difference wherever you are.** Supporting text: Discover local sustainable practices, meet the people behind them, and take part in meaningful action.
- Primary action: **Explore a city** (search or selection). Secondary: **Discover practices**. No mandatory sign-up.
- Show upcoming events only when current and approved; otherwise explain that opportunities are being curated and surface organizations and practices.
- Category entry points, selected city hubs, community stories if sourced, short mission section, and organizer invitation.
- Footer: About, listing criteria, contact, corrections, privacy, terms and language options when available.

### City hub / Explore

- City selector, concise local introduction (editorially sourced), category filters, upcoming activity section, organizations, and learning opportunities.
- Filter by category, date, event format, public availability, language, and price (free/paid/donation/unknown). Add accessibility, family-friendliness, skill or time commitment when sufficiently sourced. Do not imply that an unknown requirement is satisfied.
- Optional map pins only for known, appropriate public locations; avoid exposing private meeting points or precise sensitive ecological sites. List cards should remain useful without a map API.
- Search across titles, synonyms, practice terms, organization names, city aliases and approved descriptions.
- Empty state: “No verified upcoming events yet. Explore local organizations or suggest an activity.” No fake inventory.

### Events list and detail

Card: event name, date/time with local timezone, city/venue, type, organizer, eligibility/price when known, and source/freshness indication as appropriate. Cards for past events are explicitly labeled and omitted from upcoming results.

Detail page answers: What will happen? Why does it matter? Who runs it? When and where? Who can participate? What should I bring? Is it free? Is registration required? What languages and accessibility provisions are confirmed? What safety instructions apply? Provide official event link, last checked date, organizer profile, related practices and similar opportunities.

Primary action: **Join via organizer** or **Contact organizer** (external action in MVP); if registration is closed, show that state. For a historical or unconfirmed program use **Learn more** or **Ask about future activities**, not a join button. Never represent an outbound click as a completed registration.

### Practices index and detail

Practice pages are evergreen learning entries, distinct from dated events. Explain the practice, why it matters, how it works, safe/responsible ways to start, related formats, and local organizations or upcoming events. Preserve cultural context. Source concrete environmental claims and show the original evidence where feasible. A practice can exist even when no events are available.

### Organizations directory and detail

Show name, type, public mission/description (distinguish reported context from the organization's own stated mission), geographic coverage, related practices, linked public programs and events, official website and public organizational contact where confirmed. Label source-based leads as unverified in admin; show research context if published as such, not as a sustainability endorsement. Do not display personal contacts scraped from a report. Publish named organizer profiles only where appropriate and authorized or clearly provided for public professional contact, respecting local privacy law.

### Submission and editorial admin

A lightweight form accepts organization/activity name, city, description, category, official source URL, public contact or registration link, proposed date and timezone if relevant, accessibility/safety information if known, and submitter contact with consent. Store submissions privately until reviewed. Admin can create/edit linked records, merge duplicates, review evidence, approve/reject, archive or expire listings, and record last verification and reviewer notes. Protect admin routes with authentication and authorization. Provide a corrections/report link on published pages.

## 7. Content taxonomy: two layers, not one flat list

Use a small public navigation vocabulary, with a richer underlying research taxonomy for tagging, search synonyms, content curation and future reporting. The following mapping is a proposed Openature product taxonomy informed by the workbook and founder's examples. It does not claim every listed activity appears in the source report.

| Public category | Illustrative subtopics and formats |
|---|---|
| Waste & circular living | Beach/street cleanups, waste collection, sorting, recycling, repair, reuse, upcycling, composting, food rescue, zero-waste tours |
| Nature & restoration | Tree planting, mangrove restoration, biodiversity observation, conservation, community gardens, ecological field trips |
| Food & regenerative farming | Natural/organic farming, agroforestry, soil restoration, farm visits, harvesting, responsible sourcing, food education |
| Climate, water & energy | Water stewardship, resource conservation, renewable energy education, climate action, relevant public initiatives |
| Sustainable places & design | Regenerative buildings, urban gardens, adaptive design, ecological architecture, public spaces |
| Learning & creativity | Workshops, talks, exhibitions, education kits, hands-on crafts, tours, citizen learning |
| Community & mutual care | Volunteering, food sharing, community-led initiatives, inclusive education, mutual aid, appropriate relief support |
| Conscious living & connection | Mindfulness, gratitude, reflection, non-dogmatic community gatherings, sensory experiences |

A listing may have several categories and many practice tags; e.g., a composting workshop relates to waste, agriculture and learning. Distinguish **topic** (composting), **format** (workshop), **audience** (families), **participation mode** (learn, volunteer, visit, contribute), and **access** (public, members-only, staff-only, invitation-only, unknown). Do not expose all 510 keywords as navigation links. Reporting/governance and workplace terms can power editorial and institution research without cluttering participant navigation.

## 8. Research workbook — exact source mapping

Source workbook inspected directly: `Openature_4Ps_Sustainability_Research.xlsx`. Its `Start Here` sheet identifies the underlying source as **4P’s Corporation 2025 Sustainability Report, issued 22 April 2026**, 121 PDF pages (printed book through page 233). The workbook has six sheets, five data sheets containing **769 entries**. It is a report-derived research database, not independently verified market research or proof of Openature partnerships.

| Worksheet | Entries | Actual fields / mapping |
|---|---:|---|
| Start Here | 12 metadata rows | Source, purpose, extraction coverage, editorial decisions, limitations → source document metadata |
| Keywords | 510 | Category; Keyword / phrase; PDF spreads matched; PDF pages (1-based); Printed spread references; Evidence type → research terms, tag aliases, evidence |
| Organizations | 86 | Organization / venue; Type; Location (as reported); Reported sustainability role / context; Printed pages; PDF pages → research leads, organization draft or contextual reference |
| Activities | 71 | Program / activity; Format; Audience; Location; Organizer / collaborator; Reported participation or content; Printed pages; PDF pages → historical program, practice example, potential event series lead |
| Impact Metrics | 59 | Theme; Metric / practice; Reported value; Unit / measure; Period; Scope / qualification; Printed pages; PDF pages → metric definitions and historical source claims |
| People | 43 | Name; Role in report; Organization / context; Printed pages; PDF pages → private research/interview leads or reviewed editorial attribution |

### Original keyword group counts (research layer)

| Workbook category | Terms | Representative source terms |
|---|---:|---|
| Philosophy & values | 40 | Oneness, compassion, gratitude, interconnectedness, interdependence, Kaizen |
| Food & farming | 81 | Regenerative agriculture, mindful sourcing, natural farming, biodynamic, agroforestry |
| Waste & circularity | 89 | Zero waste, food waste management, plastic waste, zero waste tours |
| Built environment & biodiversity | 52 | Regenerative city, biodiversity workshop, living laboratory, wetland system, adaptive design |
| Energy, water & climate | 45 | Energy management, water management, climate action, energy efficiency |
| Learning & participation | 78 | Edutainment, immersive experiences, farm tours, farmer talks, mozzarella-making workshop |
| Community & social impact | 42 | Community engagement, social enterprise, community partnership, underserved communities |
| Workplace & wellbeing | 46 | People-centric happiness, equitable, workplace culture, occupational health and safety |
| Reporting & governance | 37 | ESG, GRI, SASB, materiality review, business impact |

Keyword counts refer to PDF spreads matched, not total occurrences or search demand. Section headings may inflate counts. Do not interpret counts as popularity or user interest. Groups are the workbook curator's taxonomy, not the original report's own classifications.

### Examples of real research leads (not live listings)

| Reported organization | Reported context | Product relevance | Printed pages |
|---|---|---|---|
| BINKS (Botanical Inks), Da Nang | Vegetable scraps into pigments; workshops and educational kits | Circular learning, potential workshops | 148; 150–153 |
| Sokfarm, Tra Vinh | Organic coconut nectar, Khmer farmers, soil restoration and saltwater resilience | Regenerative sourcing and farming education | 72–73; 90–93 |
| Thien Sinh Farm, Lam Dong | Whey reuse, animal feed, seedlings, farmer-led training | Farm learning, circular agriculture | 10–11; 50–53; 128–135; 148 |
| VietHarvest, Vietnam | Surplus food redistribution, material donations | Food rescue | 140–141; 148–149 |
| TONTOTON, Vietnam/Cambodia | Ocean-bound plastic collection and informal collectors' livelihoods | Waste recovery and community livelihoods | 38–39; 141–142; 184–185 |
| Dear Our Community, Vietnam | X-ternship student sustainability research | Education and youth engagement | 138 |
| for cities, Japan | Urban field research and co-hosted more-than-human workshop | Regenerative design and ecological learning | 15; 156–165; 173 |
| Gomi Recycle, Phnom Penh | Upcycles plastic waste into furnishings and boards | Circular materials and potential education | 70 |
| Glassia, Da Nang | Reuse of glass water containers | Reuse systems | 149 |
| 7 Bridges Brewing Company, Vietnam | Annual impact event with Beer United | Community-event lead | 143 |

Activities in the workbook demonstrate useful formats: Tour 4P’s farm visits, SOU FARM soil workshops and harvesting, Sea Vegetables laboratory visits, the BINKS education kits and workshops, the biodiversity workshop and Cycles of Regeneration Exhibit in HCMC, and the Peace Gallery in Hanoi. The workbook also contains internal staff training, nested activities, invitation-only programs and historical campaigns. They are not automatically accessible to the public. For example, Tour 4P’s reports four tours and 42 guests in 2025 (printed pp. 34–35; 80–89); it does not establish an upcoming tour or current registration link.

### Import and editorial workflow

1. Load the workbook into a private staging dataset. Preserve sheet, row number, raw values, source title, printed and one-based PDF page references. Use stable import IDs and repeatable upserts.
2. Normalize names and aliases, classify rows, and deduplicate entities with manual review. Some organization rows represent frameworks or contextual collaborators, not actual public hosts. Preserve the original wording separately from edited public descriptions.
3. Map terms to canonical tags and synonyms; map activity rows to program/practice leads. A historical activity is not a dated future event. Split verified recurring programs from individual scheduled occurrences.
4. Verify public participation, official sites, contacts, geographic specificity, schedule, language, permission and other relevant details using organizer or official sources before creating joinable events. If a region is the only location known, do not infer a city or exact coordinates.
5. Store original evidence and new verification sources separately. Record reviewer, date checked, status and next review date. Maintain internal notes and public-safe descriptions.
6. Publish approved records, with provenance and freshness. Flag changes, cancel outdated events, and review corrections.

Workbook limitations: no external websites, contact links or current schedules were researched in the extraction; locations and roles reflect report context. All impact metrics are reported claims, including adverse outcomes and contradictory figures. Some image-only notes and diagrams are not exhaustively transcribed. Not all 165 sustainable suppliers or 11 university affiliates are named. Do not sum participation counts from nested programs, combine incomparable units or claim that the database is complete.

## 9. Connected domain model

Model the platform as a location-aware network, not isolated pages. Each entity has a stable ID, timestamps, editorial state, source links and where appropriate a unique slug. Store country/city/venue relations explicitly. Suggested relational structure:

```mermaid
erDiagram
  COUNTRY ||--o{ CITY : contains
  CITY ||--o{ VENUE : contains
  ORGANIZATION ||--o{ ORGANIZATION_LOCATION : operates_in
  CITY ||--o{ ORGANIZATION_LOCATION : hosts
  ORGANIZATION ||--o{ PROGRAM : manages
  PROGRAM o|--o{ EVENT : has_occurrences
  CITY ||--o{ EVENT : hosts
  VENUE o|--o{ EVENT : held_at
  ORGANIZATION ||--o{ EVENT_ORGANIZER : hosts
  EVENT ||--o{ EVENT_ORGANIZER : has
  EVENT ||--o{ EVENT_PRACTICE : involves
  PRACTICE ||--o{ EVENT_PRACTICE : relates
  ORGANIZATION ||--o{ ORGANIZATION_PRACTICE : works_on
  PRACTICE ||--o{ ORGANIZATION_PRACTICE : relates
  ORGANIZATION ||--o{ ORGANIZER_MEMBERSHIP : has
  USER ||--o{ ORGANIZER_MEMBERSHIP : belongs_to
  USER ||--o{ REGISTRATION : joins_later
  EVENT ||--o{ REGISTRATION : receives_later
  SOURCE ||--o{ EVIDENCE : supports
  EVENT ||--o{ IMPACT_RECORD : reports_later
```

| Entity | Key fields / purpose |
|---|---|
| Country, city | Name, ISO country code, localized names, region, IANA timezone, approximate coordinates, slug, description |
| Venue | City, public address/coordinates when appropriate, access notes, source |
| Organization | Name, aliases, type, summary, public mission if sourced, website, public contact channels, verification and ownership status |
| Organization location | Organization ID, city ID, coverage type, local address/website if verified |
| Practice | Title, summary, educational body, risks/responsible participation, parent topic, tags, sources |
| Category / tag | Stable slug, name, description, synonyms, parent; many-to-many links to content |
| Program | Organization, title, format, historical/active/unknown status, audience, participation access, related practices and locations |
| Event | Title, organizer(s), optional program ID, city, venue, start/end timestamps, timezone, language, price/currency, access, participation instructions, official URL, safety, accessibility, lifecycle status, last checked |
| Person / contact | Internal research identity or opt-in public profile; role, organization, visibility, approved public channel; no unnecessary personal data |
| User | Minimal auth identity, optional display name, language and preferences; public profile opt-in |
| Organizer membership | User, organization, role (owner/editor), status; permission boundary |
| Submission | Submitter details private, proposed listing data, source, moderation status, reviewer notes |
| Source / evidence | Source title/type/URL if available, workbook sheet/row, page references, observed claim or excerpt, linked entity, retrieved date, verification metadata |
| Bookmark | User or local anonymous storage, entity type/ID, timestamp (optional MVP) |
| Registration / attendance | Phase 2: user, event, status, consent, organizer confirmation; restricted access |
| Impact record | Later: event/program, metric, numeric value, unit, period/scope, measurement method, evidence, verification level |

Use join tables for multiple organizations, categories, practices, and sources. For evidence links, implement explicit typed join tables or another integrity-checked reference design; avoid orphaned polymorphic references. Source claims are distinct from verified platform data. Keep personal research leads separate from user accounts.

### State model and date handling

Maintain independent fields for editorial state (`draft`, `in_review`, `published`, `rejected`, `archived`), verification (`unverified`, `source_checked`, `organizer_confirmed`, `needs_review`) and event lifecycle (`scheduled`, `cancelled`, `postponed`, `completed`, `date_unknown`). A published article about a historic program is legitimate without a verified future date. Upcoming events require published + acceptable verification + scheduled + a future or ongoing occurrence and known timezone. Store UTC timestamps with the local timezone for display; never invent time values or substitute an event series' creation date. Recurrence support later generates occurrences and respects cancellation overrides.

## 10. MVP scope and launch strategy

### Phase 1 — Discovery first (build now)

- Public home, city hub, event directory, practice library, organization directory and linked details.
- Search, category/city/date filters, clear empty states and direct official participation/contact links.
- Source-aware content model, spreadsheet staging/import, secure editorial review and submission form.
- Responsive, accessible website; optional bookmarks using local storage without mandatory login.
- Basic privacy-conscious analytics for discovery and outbound engagement.

Pilot one city with manually verified organizations and a genuinely useful set of public activities. The founder previously approved Da Nang, Hoi An and Chiang Mai as candidate geographies, not a confirmed launch decision. Choose the first city based on actual initiative density, organizer willingness, accessibility of public schedules, and founder capacity for field research. Da Nang is a possible starting point given relevant workbook leads. A suggested pilot target is 20–30 researched organizations, but only publish records that meet the editorial policy. No minimum artificial event count.

**Not in MVP:** native social feed, followers, chat, payments, internal registration, event ticketing, complex gamification, public volunteer leaderboards, automatic carbon accounting, autonomous bulk publishing, fully global launch.

### Phase 2 — Organizer platform

Organization claim/onboarding with verification; staff roles; create/edit events and recurring series; drafts and publication; capacity and waitlist; opt-in participant registration; attendance confirmation; cancellation/rescheduling notifications; simple organizer dashboard. Organizers can work across cities and venues. Respect organizer ownership and consent; use clear moderation and audit trails. Provide calendar export and shareable event links when useful. Support free events first, defer payment decisions.

### Phase 3 — Community and impact

Opt-in profiles, contribution history, repeat participation, organizer-confirmed hours and outcomes, accessible community stories, connections mediated through public channels or consent. Avoid shame, competition and moral scoring. Add group-level impact views when measurement quality supports them. Do not expose volunteer lists publicly by default.

### Phase 4 — Global network

Multilingual content, local editorial partners, municipal and NGO integrations, verified public data feeds, responsible corporate volunteering, institutional reporting, regional discovery. Automate data collection and duplicate detection only with source rights, review and freshness controls. Global-ready data does not require a global launch.

## 11. Suggested technical architecture (not a mandate)

Prefer the existing project stack if present. If greenfield, a reasonable option is SvelteKit or Next.js with TypeScript for the public website and protected admin; PostgreSQL (e.g. Supabase) for relational records and auth/storage if already selected; server-rendered public pages for shareability and search discovery; a lightweight CSS system; deployment on a suitable host such as Vercel. No vendor-specific implementation is required by this brief. Use a map provider only if needed, with correct attribution, quotas and privacy controls. Begin with database search and aliases; introduce external search only when justified by scale.

```mermaid
flowchart LR
  X[Workbook and official sources] --> S[Private staging/import]
  S --> R[Editorial review]
  F[Public suggestion form] --> R
  R --> D[(Relational database)]
  D --> W[Public discovery website]
  W --> O[Official organizer registration/contact]
  D --> M[Protected editor/admin]
  P[Future organizer dashboard] --> D
  D --> A[Aggregate impact and analytics later]
```

Recommended separation: `/app` or `src/routes` for pages; reusable components for cards, filters, location controls, source labels and empty states; domain types and validation; database migrations and seed scripts; import pipeline; protected admin/server actions; tests and setup documentation. Keep `.env.example` free of secrets. Use a data-access layer so demo content can be replaced by real records without rewriting UI. Public access only to approved fields; enforce permissions on the server/database, not solely by hiding buttons. Validate form input and URLs, rate-limit submissions, sanitize rich text, prevent cross-organization edits, and keep audit records. Provide backups and correction/deletion workflows. Do not send personal contact data to analytics.

## 12. Design direction

A calm, contemporary, editorial, nature-connected visual identity. Human, welcoming and useful rather than corporate ESG branding or a luxury eco-travel aesthetic. Suggested design choices, not an existing approved brand system:

- Natural off-white backgrounds, deep forest/ink text, restrained green accents, earthy secondary tones, high contrast. Example tokens: background `#F7F6F0`, ink `#20332B`, primary `#315B44`, accent `#DDE8D8`; adjust for WCAG contrast and real imagery.
- Clear, readable typography; generous spacing; meaningful photography of real local people, environments and activities, with permission and attribution. Avoid fabricated documentary imagery or misleading event photos. For development use neutral placeholders labeled accordingly.
- Reusable location selector, category chips, event and organization cards, practice cards, date row, official-source indicator, last-checked metadata, participation CTA, empty/loading/error states.
- Mobile-first layouts, keyboard navigation, semantic headings, screen-reader labels, visible focus, contrast, reduced-motion support, responsive images and no mandatory map interaction. Target WCAG 2.2 AA as an implementation goal.
- Avoid dark patterns, forced accounts, infinite-scroll as the default, intrusive tracking, greenwashing language and over-reliance on visual badges. Make practical joining information more prominent than inspirational copy.

Sample public copy (proposed): “Discover what people are doing to care for the place you call home — or the place you’re visiting. Find a local initiative, learn something new, and contribute together.”

## 13. Measurement and sustainable business model

**North Star:** Monthly meaningful participations in local initiatives (count of unique person-event attendances or equivalent verified participation records in a calendar month; define the month/timezone consistently; exclude cancellations, duplicates and demo data). This becomes measurable when organizers supply attendance or other reliable confirmation. In the outbound-link MVP it is not directly observable: track intent proxies separately and use voluntary follow-up or organizer feedback to validate real-world participation.

| Stage | Metrics / interpretation |
|---|---|
| Discovery | City selections, practice/organization/event detail views, search success, no-result rate |
| Intent | Official join-link clicks, public contact clicks, saves; not confirmed registrations |
| Supply | Active verified organizers, upcoming verified occurrences, listings with current sources, review/expiration rates |
| Participation | Confirmed attendance, repeat participation, volunteering hours (when reliably collected) |
| Organizer value | Time to publish, successful event updates, organizer retention, satisfaction |
| Outcomes | Activity-specific verified measures such as collected waste weight, surviving planted trees, food redistributed; include method and scope |

Analytics events may include `city_selected`, `search_performed`, `filter_applied`, `practice_viewed`, `event_viewed`, `organization_viewed`, `organizer_link_clicked`, `event_join_link_clicked`, `listing_submitted`; later `registration_confirmed`, `attendance_confirmed`, `impact_record_verified`. Avoid sensitive data in payloads. A source example: the workbook's 56.73% local sourcing figure is reported global procurement value for 2025, not Openature's metric or a city-level result. Preserve period, unit and scope; don't equate planting with survival, collected material with recycled material, or proxy clicks with environmental impact.

Keep discovery and ordinary participation free wherever feasible. Potential future revenue: advanced organizer management, corporate volunteering coordination, municipal reporting, responsible sponsorship, paid educational experiences, grants/foundation partnerships. These are unvalidated hypotheses, not commitments or reasons to rank paying partners above relevant community initiatives. Label sponsorship, retain editorial independence and avoid claiming sustainability certification.

## 14. Definition of done for the first working website

- [ ] Home explains Openature's real-world purpose and provides direct discovery navigation.
- [ ] Visitors can select a city and find related organizations, practices and available events without signing in.
- [ ] Search and filters work against connected data; URL/detail navigation is shareable; empty and error states are meaningful.
- [ ] Event, organization and practice detail pages link to each other correctly; multiple organizers and topics are supported.
- [ ] Historical report-derived programs are visibly distinct from current joinable events; unknown schedules or availability never appear as confirmed.
- [ ] Every published factual listing has appropriate source information, and event join/contact actions go to verified public destinations.
- [ ] All 769 workbook data rows are accounted for in a staging import or documented import report; duplicates and rejected rows are traceable. Source page references are preserved. No obligation to publish every row.
- [ ] Public suggestions enter a private moderation queue; unapproved records and private contact details cannot be fetched through public APIs; admin permissions tested.
- [ ] City selection works without device geolocation; mobile and desktop navigation work; keyboard and accessible list alternative tested.
- [ ] Date/time display handles local timezone; past/cancelled events are excluded from upcoming results; unknown prices or access are not misrepresented.
- [ ] No unsupported claims of environmental outcomes, real partnerships, registration success or organizer endorsement.
- [ ] Repository includes setup instructions, migrations, import command or documented manual process, tests, sample environment file, and a list of remaining implementation tasks.

## 15. Execution order for the agent

1. Inspect project context and workbook; report current stack and proposed implementation choices. Identify missing assets or credentials without blocking basic development.
2. Create the shared domain model, validation, source provenance and sample data isolated from production. Design import and moderation before public publishing.
3. Build the responsive visual system and home/Explore flows, then city, practice, event and organization pages. Connect all routes and relationships.
4. Implement search and filters, public-source contact actions, and clear historic/empty states. Verify mobile navigation and keyboard usability.
5. Implement submissions, review queue and editor permissions, and run the workbook import into staging. Do not publish unverified entries automatically.
6. Verify data integrity, timezone/status behavior, access control, accessibility, link behavior and analytics labels. Document what is working and what remains. Make the site deployment-ready without assuming permission to deploy.
7. Only after discovery is usable and pilot demand is understood, begin organizer self-service and internal registration.

## 16. Open decisions and constraints

The founder has approved the mission and overall discovery → organizer direction. The following remain open: launch city, exact design identity and domain, technology provider, hosting budget, public content language(s), event moderation criteria and review cadence, legal/privacy policies by jurisdiction, organizer agreements, image rights, analytics service, verification staffing, and commercial model. Use English-first and manual editorial review as provisional implementation defaults; architecture should permit localization later. Do not infer that an entity mentioned in the 4P’s report endorses or partners with Openature. The original report itself was not independently rechecked for this brief; the workbook is the directly inspected source.

**End goal:** A person can arrive in a town, discover what local people are doing to care for Earth and one another, understand how to take part, and connect with the right organizer. Over time, organizers anywhere can publish those opportunities themselves. Success is meaningful participation in the world outside the screen.
