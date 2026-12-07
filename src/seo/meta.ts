// Per-page SEO metadata: <title>, description, canonical path, Open Graph and schema.org JSON-LD.
// Used at build time by scripts/prerender.ts and in the browser to keep document.title in sync.
import {
  ECOSYSTEM_ENTITIES,
  JOURNAL_POSTS,
  PILLARS,
  REGIONS,
  TOPIC_DOMAINS,
} from '../data/ecosystemData';
import { CATEGORIES, CITIES, EVENTS, ORGANIZATIONS, PRACTICES } from '../data/openatureData';
import type { EcosystemEntity, PillarType } from '../types/ecosystem';
import type { EventItem, Organization, Practice, SourceReference } from '../types/domain';

export const SITE_NAME = 'Openature';
export const DEFAULT_TITLE = 'Openature — Discover a better way to live and do business.';
export const DEFAULT_DESCRIPTION =
  'Explore source-aware businesses, people, places, communities, experiences, and practical knowledge building a more regenerative future across Thailand and Southeast Asia.';

export type JsonLd = Record<string, unknown>;

export interface PageMeta {
  /** Path without the deploy base, always starting with "/" (e.g. "/businesses/hillkoff"). */
  path: string;
  title: string;
  description: string;
  /** Absolute or base-relative image URL (base-relative ones are made absolute with siteUrl). */
  image?: string;
  ogType: 'website' | 'article' | 'profile';
  noindex?: boolean;
  /** true when the path matches no known page (served as 404). */
  notFound?: boolean;
  /** Most recent content date (YYYY-MM-DD) for sitemap lastmod. */
  lastmod?: string;
  jsonLd: JsonLd[];
}

const PILLAR_SET = new Set<string>(PILLARS.map((p) => p.slug));

function clip(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\s—-]+$/, '')}…`;
}

function title(part: string): string {
  return `${part} | ${SITE_NAME}`;
}

function latest(...dates: Array<string | undefined>): string | undefined {
  return dates.filter((d): d is string => !!d && /^\d{4}-\d{2}-\d{2}/.test(d)).sort().pop()?.slice(0, 10);
}

/** Normalise a router pathname: no trailing slash (except root), no ".html", no "/index". */
export function normalizePath(pathname: string): string {
  let p = pathname.split(/[?#]/)[0] || '/';
  p = p.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p || '/';
}

// ---------- JSON-LD helpers ----------

interface Ctx {
  siteUrl: string; // absolute, no trailing slash, includes deploy base
}

const abs = (ctx: Ctx, path: string) => `${ctx.siteUrl}${path === '/' ? '/' : path}`;

/** Images in data already include the Vite base (e.g. "/openature-site/assets/..."). */
function absImage(ctx: Ctx, src?: string): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//.test(src)) return src;
  const origin = new URL(ctx.siteUrl).origin;
  return `${origin}${src.startsWith('/') ? '' : '/'}${src}`;
}

function breadcrumbs(ctx: Ctx, items: Array<[string, string]>): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'] as [string, string], ...items].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: abs(ctx, path),
    })),
  };
}

const publisher = (ctx: Ctx): JsonLd => ({
  '@type': 'Organization',
  '@id': `${ctx.siteUrl}/#organization`,
  name: SITE_NAME,
  url: abs(ctx, '/'),
});

function citationsFromSources(sources: Array<{ title: string; url?: string; publisher?: string }>): JsonLd[] {
  return sources.map((s) => ({
    '@type': 'CreativeWork',
    name: s.title,
    ...(s.url ? { url: s.url } : {}),
    ...(s.publisher ? { publisher: { '@type': 'Organization', name: s.publisher } } : {}),
  }));
}

function sourceUrls(sources: Array<{ url?: string }>): string[] {
  return sources.map((s) => s.url).filter((u): u is string => !!u);
}

function webPage(ctx: Ctx, path: string, name: string, description: string, type = 'WebPage'): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${abs(ctx, path)}#webpage`,
    url: abs(ctx, path),
    name,
    description,
    isPartOf: { '@type': 'WebSite', '@id': `${ctx.siteUrl}/#website`, name: SITE_NAME, url: abs(ctx, '/') },
    publisher: publisher(ctx),
  };
}

function entityJsonLd(ctx: Ctx, e: EcosystemEntity, path: string): JsonLd {
  const base: JsonLd = {
    '@context': 'https://schema.org',
    '@id': `${abs(ctx, path)}#entity`,
    name: e.name,
    ...(e.localName || e.aliases.length
      ? { alternateName: [e.localName, ...e.aliases].filter(Boolean) }
      : {}),
    description: e.summary,
    url: abs(ctx, path),
    image: absImage(ctx, e.image),
    ...(e.officialUrl ? { sameAs: [e.officialUrl] } : {}),
    mainEntityOfPage: abs(ctx, path),
    subjectOf: citationsFromSources(e.sources),
  };
  const address = { '@type': 'PostalAddress', addressLocality: e.locality, addressCountry: e.country };
  switch (e.pillar) {
    case 'businesses':
      return {
        ...base,
        '@type': 'Organization',
        address,
        ...(e.businessMeta
          ? {
              knowsAbout: e.businessMeta.productTypes,
              areaServed: e.businessMeta.serviceRegions,
            }
          : {}),
      };
    case 'communities':
      return { ...base, '@type': 'Organization', address, ...(e.communityMeta ? { knowsAbout: e.communityMeta.focus } : {}) };
    case 'people':
      return {
        ...base,
        '@type': 'Person',
        ...(e.personMeta
          ? {
              jobTitle: e.personMeta.role,
              knowsAbout: e.personMeta.expertise,
              affiliation: { '@type': 'Organization', name: e.personMeta.affiliation },
              ...(e.personMeta.linkedinUrl ? { sameAs: [e.personMeta.linkedinUrl, ...(e.officialUrl ? [e.officialUrl] : [])] } : {}),
            }
          : {}),
        homeLocation: { '@type': 'Place', name: e.locality, address },
      };
    case 'places':
      return {
        ...base,
        '@type': 'Place',
        address: e.placeMeta?.address
          ? { ...address, streetAddress: e.placeMeta.address }
          : address,
      };
    case 'experiences': {
      const m = e.experienceMeta;
      return {
        ...base,
        '@type': 'Event',
        ...(m?.startIso ? { startDate: m.startIso } : {}),
        ...(m?.endIso ? { endDate: m.endIso } : {}),
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: { '@type': 'Place', name: e.locality, address },
        ...(m ? { organizer: { '@type': 'Organization', name: m.organizerName } } : {}),
        ...(m?.costType === 'free'
          ? { isAccessibleForFree: true }
          : {}),
      };
    }
    case 'knowledge': {
      const m = e.knowledgeMeta;
      return {
        ...base,
        '@type': 'Article',
        headline: e.name,
        ...(m
          ? {
              author: { '@type': 'Organization', name: m.author },
              ...(/^\d{4}/.test(m.publishedDate) ? { datePublished: m.publishedDate } : {}),
              abstract: m.keyTakeaways.join(' '),
            }
          : {}),
        dateModified: e.lastReviewed,
        publisher: publisher(ctx),
        citation: citationsFromSources(e.sources),
        about: e.topicSlugs.map((t) => TOPIC_DOMAINS.find((d) => d.slug === t)?.name).filter(Boolean),
      };
    }
  }
}

function legacySourcesLd(sources: SourceReference[]): JsonLd[] {
  return sources.map((s) => ({
    '@type': 'CreativeWork',
    name: s.title,
    ...(s.url ? { url: s.url } : {}),
    ...(s.reportCitation ? { description: s.reportCitation } : {}),
  }));
}

function organizationJsonLd(ctx: Ctx, o: Organization, path: string): JsonLd {
  const city = CITIES.find((c) => c.slug === o.citySlug);
  return {
    '@context': 'https://schema.org',
    '@type': o.type === 'Place' ? 'Place' : o.type === 'Farm' || o.type === 'Company' ? 'LocalBusiness' : 'Organization',
    '@id': `${abs(ctx, path)}#entity`,
    name: o.name,
    ...(o.aliases.length ? { alternateName: o.aliases } : {}),
    description: o.summary,
    url: abs(ctx, path),
    image: absImage(ctx, o.image),
    ...(o.websiteUrl ? { sameAs: [o.websiteUrl] } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(o.address ? { streetAddress: o.address } : {}),
      addressLocality: city?.name || o.cityLabel,
      addressCountry: o.country,
    },
    mainEntityOfPage: abs(ctx, path),
    subjectOf: legacySourcesLd(o.sources),
  };
}

function practiceJsonLd(ctx: Ctx, p: Practice, path: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': `${abs(ctx, path)}#howto`,
    name: p.title,
    description: p.summary,
    url: abs(ctx, path),
    image: absImage(ctx, p.image),
    step: p.howItWorks.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text })),
    abstract: p.whyItMatters,
    keywords: p.tags.join(', '),
    citation: legacySourcesLd(p.sources),
    publisher: publisher(ctx),
  };
}

function eventJsonLd(ctx: Ctx, e: EventItem, path: string): JsonLd {
  const status: Record<string, string> = {
    scheduled: 'https://schema.org/EventScheduled',
    ongoing: 'https://schema.org/EventScheduled',
    completed: 'https://schema.org/EventScheduled',
    cancelled: 'https://schema.org/EventCancelled',
  };
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    '@id': `${abs(ctx, path)}#event`,
    name: e.title,
    description: e.summary,
    url: abs(ctx, path),
    image: absImage(ctx, e.image),
    ...(e.startIso ? { startDate: e.startIso } : {}),
    ...(e.endIso ? { endDate: e.endIso } : {}),
    ...(status[e.lifecycleStatus] ? { eventStatus: status[e.lifecycleStatus] } : {}),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: e.venueName,
      address: { '@type': 'PostalAddress', addressLocality: e.cityLabel, addressCountry: e.country },
    },
    organizer: e.organizationSlugs
      .map((s) => ORGANIZATIONS.find((o) => o.slug === s))
      .filter((o): o is Organization => !!o)
      .map((o) => ({ '@type': 'Organization', name: o.name, url: abs(ctx, `/organizations/${o.slug}`) })),
    ...(e.priceType === 'free' ? { isAccessibleForFree: true } : {}),
    inLanguage: e.languages,
    ...(e.officialUrl ? { sameAs: [e.officialUrl] } : {}),
    subjectOf: legacySourcesLd(e.sources),
  };
}

// ---------- Route table ----------

const STATIC_PAGES: Record<string, { title: string; description: string; noindex?: boolean; crumb?: string }> = {
  '/discover': {
    title: 'Discover sustainability in Asia',
    description:
      'Search and filter source-linked businesses, people, places, communities, experiences and knowledge across Thailand, Vietnam and Southeast Asia.',
  },
  '/search': {
    title: 'Search',
    description: 'Search the Openature database of source-linked sustainability records in Asia.',
  },
  '/topics': {
    title: 'Topics',
    description:
      'Ten sustainability topic domains, from circular economy to climate technology, each linked to source-checked records in Asia.',
  },
  '/journal': {
    title: 'Journal',
    description: 'Field stories, interviews, research notes and ecosystem essays from the Openature editorial desk.',
  },
  '/for-business': {
    title: 'For business',
    description:
      'Source-linked supplier shortlists, research requests and database access for businesses working on sustainability in Asia. Nobody can pay to be listed.',
  },
  '/for-business/research': {
    title: 'Research requests',
    description: 'Commission source-linked research on sustainable suppliers, places and practices in Asia.',
    crumb: 'Research',
  },
  '/for-business/intelligence': {
    title: 'Ecosystem intelligence',
    description: 'Report insights and ecosystem maps built from public, source-linked sustainability records in Asia.',
    crumb: 'Intelligence',
  },
  '/for-business/data': {
    title: 'Data and API access',
    description: 'Planned database and API access to Openature records, with sources on every record.',
    crumb: 'Data',
  },
  '/manifesto': {
    title: 'Manifesto',
    description: 'Why Openature exists: open, source-linked knowledge about sustainability in Asia, with no pay-to-rank.',
  },
  '/methodology': {
    title: 'Methodology',
    description:
      'How Openature researches, checks and links records: sources on every record, evidence states, and easy corrections.',
  },
  '/about': {
    title: 'About',
    description: 'About Openature, an AI-ready, source-linked database of sustainability in Asia.',
  },
  '/submit': {
    title: 'Suggest a record',
    description: 'Suggest a business, person, place, community, experience or resource for Openature, with a source link.',
  },
  '/contact': { title: 'Contact', description: 'Contact the Openature team.' },
  '/privacy': { title: 'Privacy', description: 'How Openature handles personal data.' },
  '/terms': { title: 'Terms', description: 'Terms of use for Openature.' },
  '/credits': { title: 'Sources and credits', description: 'The open data, sources and tools behind Openature, with their licences.' },
  '/saved': { title: 'Saved', description: 'Records you saved on this device.', noindex: true },
  '/admin': { title: 'Admin', description: 'Openature editorial queue.', noindex: true },
  '/system': { title: 'Design system', description: 'Openature UI block catalog.', noindex: true },
  '/explore': {
    title: 'Explore by city',
    description: 'City hubs for sustainable organizations, practices and events across Southeast Asia.',
  },
  '/events': {
    title: 'Events',
    description: 'Workshops, clean-ups, farm visits, forums and field walks about sustainability in Southeast Asia.',
  },
  '/practices': {
    title: 'Practices',
    description: 'Practical, source-linked guides to sustainable practices, from composting to natural dyeing.',
  },
  '/organizations': {
    title: 'Organizations',
    description: 'Source-linked organizations, farms, social enterprises and communities working on sustainability in Asia.',
  },
};

export function notFoundMeta(path: string): PageMeta {
  return {
    path,
    title: title('Page not found'),
    description: 'This page does not exist on Openature. Try the directory or search.',
    ogType: 'website',
    noindex: true,
    notFound: true,
    jsonLd: [],
  };
}

/**
 * Metadata for a router path (without the deploy base).
 * siteUrl: absolute site URL including the deploy base, without trailing slash
 * (e.g. "https://alohazen.github.io/openature-site"). Only needed for JSON-LD URLs.
 */
export function getPageMeta(pathname: string, siteUrl = ''): PageMeta {
  const path = normalizePath(pathname);
  const ctx: Ctx = { siteUrl: siteUrl.replace(/\/+$/, '') || 'https://openature.invalid' };
  const seg = path.split('/').filter(Boolean);

  if (path === '/') {
    return {
      path,
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      ogType: 'website',
      lastmod: latest(...ECOSYSTEM_ENTITIES.map((e) => e.lastReviewed), ...JOURNAL_POSTS.map((j) => j.updatedDate)),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': `${ctx.siteUrl}/#website`,
          name: SITE_NAME,
          url: abs(ctx, '/'),
          description: DEFAULT_DESCRIPTION,
          publisher: publisher(ctx),
          potentialAction: {
            '@type': 'SearchAction',
            target: { '@type': 'EntryPoint', urlTemplate: `${abs(ctx, '/search')}?q={search_term_string}` },
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@context': 'https://schema.org',
          ...publisher(ctx),
          description:
            'Openature is a source-linked, AI-ready database of sustainability businesses, people, places, communities and knowledge in Asia. Nobody can pay to be listed or ranked.',
          logo: absImage(ctx, `${new URL(ctx.siteUrl).pathname.replace(/\/$/, '')}/favicon.svg`),
        },
      ],
    };
  }

  // Six pillars: /businesses, /businesses/:slug ...
  if (PILLAR_SET.has(seg[0])) {
    const pillar = PILLARS.find((p) => p.slug === seg[0])!;
    if (seg.length === 1) {
      const entities = ECOSYSTEM_ENTITIES.filter((e) => e.pillar === pillar.slug && !e.isArchived);
      const description = clip(`${pillar.tagline}. ${pillar.description}`);
      return {
        path,
        title: title(`${pillar.label}: ${pillar.tagline}`),
        description,
        ogType: 'website',
        lastmod: latest(...entities.map((e) => e.lastReviewed)),
        jsonLd: [
          {
            ...webPage(ctx, path, pillar.label, description, 'CollectionPage'),
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: entities.length,
              itemListElement: entities.map((e, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: e.name,
                url: abs(ctx, `/${e.pillar}/${e.slug}`),
              })),
            },
          },
          breadcrumbs(ctx, [[pillar.label, path]]),
        ],
      };
    }
    if (seg.length === 2) {
      const e = ECOSYSTEM_ENTITIES.find((x) => x.slug === seg[1] && x.pillar === pillar.slug);
      if (!e) return notFoundMeta(path);
      return {
        path,
        title: title(`${e.name}${e.locality ? ` — ${e.locality}` : ''}`),
        description: clip(e.summary),
        image: e.image,
        ogType: e.pillar === 'people' ? 'profile' : e.pillar === 'knowledge' ? 'article' : 'website',
        noindex: !!e.isArchived,
        lastmod: latest(e.lastReviewed),
        jsonLd: [
          entityJsonLd(ctx, e, path),
          breadcrumbs(ctx, [
            [pillar.label, `/${pillar.slug}`],
            [e.name, path],
          ]),
        ],
      };
    }
    return notFoundMeta(path);
  }

  if (seg[0] === 'topics' && seg.length === 2) {
    const t = TOPIC_DOMAINS.find((x) => x.slug === seg[1]);
    if (!t) return notFoundMeta(path);
    const description = clip(t.definition);
    const entities = ECOSYSTEM_ENTITIES.filter((e) => e.topicSlugs.includes(t.slug) && !e.isArchived);
    return {
      path,
      title: title(`${t.name} in Asia`),
      description,
      ogType: 'website',
      lastmod: latest(...entities.map((e) => e.lastReviewed)),
      jsonLd: [
        {
          ...webPage(ctx, path, t.name, description, 'CollectionPage'),
          about: { '@type': 'DefinedTerm', name: t.name, description: t.definition, alternateName: t.aliases.en },
          hasPart: entities.map((e) => ({ '@type': 'Thing', name: e.name, url: abs(ctx, `/${e.pillar}/${e.slug}`) })),
        },
        breadcrumbs(ctx, [
          ['Topics', '/topics'],
          [t.name, path],
        ]),
      ],
    };
  }

  if (seg[0] === 'regions' && seg.length === 2) {
    const r = REGIONS.find((x) => x.slug === seg[1]);
    if (!r) return notFoundMeta(path);
    const description = clip(r.summary);
    return {
      path,
      title: title(`Sustainability in ${r.name}`),
      description,
      image: r.heroImage,
      ogType: 'website',
      lastmod: latest(r.lastUpdated),
      jsonLd: [
        {
          ...webPage(ctx, path, `Sustainability in ${r.name}`, description, 'CollectionPage'),
          about: {
            '@type': 'Place',
            name: r.name,
            alternateName: r.localName,
            containsPlace: r.subregions.map((s) => ({ '@type': 'Place', name: s })),
          },
        },
        breadcrumbs(ctx, [[r.name, path]]),
      ],
    };
  }

  if (seg[0] === 'journal' && seg.length === 2) {
    const j = JOURNAL_POSTS.find((x) => x.slug === seg[1]);
    if (!j) return notFoundMeta(path);
    return {
      path,
      title: title(j.title),
      description: clip(j.deck),
      image: j.image,
      ogType: 'article',
      lastmod: latest(j.updatedDate, j.publishedDate),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          '@id': `${abs(ctx, path)}#article`,
          headline: j.title,
          description: j.deck,
          articleSection: j.category,
          url: abs(ctx, path),
          mainEntityOfPage: abs(ctx, path),
          image: absImage(ctx, j.image),
          author: { '@type': 'Organization', name: j.author },
          publisher: publisher(ctx),
          datePublished: j.publishedDate,
          dateModified: j.updatedDate,
          about: j.topicSlugs.map((t) => TOPIC_DOMAINS.find((d) => d.slug === t)?.name).filter(Boolean),
          mentions: j.relatedEntitySlugs
            .map((r) => ECOSYSTEM_ENTITIES.find((e) => e.slug === r.slug && e.pillar === r.pillar))
            .filter((e): e is EcosystemEntity => !!e)
            .map((e) => ({ '@type': 'Thing', name: e.name, url: abs(ctx, `/${e.pillar}/${e.slug}`) })),
          citation: citationsFromSources(j.sources || []),
        },
        breadcrumbs(ctx, [
          ['Journal', '/journal'],
          [j.title, path],
        ]),
      ],
    };
  }

  if (seg[0] === 'explore' && seg.length === 3) {
    const c = CITIES.find((x) => x.slug === seg[2] && x.countrySlug === seg[1]);
    if (!c) return notFoundMeta(path);
    const description = clip(c.summary);
    return {
      path,
      title: title(`Sustainability in ${c.name}, ${c.country}`),
      description,
      image: c.heroImage,
      ogType: 'website',
      jsonLd: [
        {
          ...webPage(ctx, path, `${c.name}, ${c.country}`, description, 'CollectionPage'),
          about: {
            '@type': 'City',
            name: c.name,
            alternateName: [c.localName, ...c.aliases].filter(Boolean),
            containedInPlace: { '@type': 'Country', name: c.country },
          },
        },
        breadcrumbs(ctx, [
          ['Explore', '/explore'],
          [c.name, path],
        ]),
      ],
    };
  }

  if (seg[0] === 'events' && seg.length === 2) {
    const e = EVENTS.find((x) => x.slug === seg[1]);
    if (!e) return notFoundMeta(path);
    return {
      path,
      title: title(`${e.title} — ${e.cityLabel}`),
      description: clip(e.summary),
      image: e.image,
      ogType: 'website',
      lastmod: latest(...e.sources.map((s) => s.checkedDate)),
      jsonLd: [
        eventJsonLd(ctx, e, path),
        breadcrumbs(ctx, [
          ['Events', '/events'],
          [e.title, path],
        ]),
      ],
    };
  }

  if (seg[0] === 'practices' && seg.length === 2) {
    const p = PRACTICES.find((x) => x.slug === seg[1]);
    if (!p) return notFoundMeta(path);
    const category = CATEGORIES.find((c) => c.slug === p.category);
    return {
      path,
      title: title(`${p.title}${category ? ` — ${category.shortName}` : ''}`),
      description: clip(p.summary),
      image: p.image,
      ogType: 'article',
      lastmod: latest(...p.sources.map((s) => s.checkedDate)),
      jsonLd: [
        practiceJsonLd(ctx, p, path),
        breadcrumbs(ctx, [
          ['Practices', '/practices'],
          [p.title, path],
        ]),
      ],
    };
  }

  if (seg[0] === 'organizations' && seg.length === 2) {
    const o = ORGANIZATIONS.find((x) => x.slug === seg[1]);
    if (!o) return notFoundMeta(path);
    return {
      path,
      title: title(`${o.name} — ${o.cityLabel}`),
      description: clip(o.summary),
      image: o.image,
      ogType: 'website',
      lastmod: latest(...o.sources.map((s) => s.checkedDate)),
      jsonLd: [
        organizationJsonLd(ctx, o, path),
        breadcrumbs(ctx, [
          ['Organizations', '/organizations'],
          [o.name, path],
        ]),
      ],
    };
  }

  // /system/* is the standalone design catalog.
  if (seg[0] === 'system') {
    return { path, ...STATIC_PAGES['/system'], title: title(STATIC_PAGES['/system'].title), ogType: 'website', noindex: true, jsonLd: [] };
  }

  const page = STATIC_PAGES[path];
  if (page) {
    const crumbs: Array<[string, string]> =
      seg.length > 1
        ? [
            [STATIC_PAGES[`/${seg[0]}`]?.title || seg[0], `/${seg[0]}`],
            [page.crumb || page.title, path],
          ]
        : [[page.title, path]];
    return {
      path,
      title: title(page.title),
      description: page.description,
      ogType: 'website',
      noindex: page.noindex,
      jsonLd: page.noindex ? [] : [webPage(ctx, path, page.title, page.description), breadcrumbs(ctx, crumbs)],
    };
  }

  return notFoundMeta(path);
}

/** Every path to pre-render at build time. */
export function getPrerenderPaths(): string[] {
  const paths = new Set<string>(['/', ...Object.keys(STATIC_PAGES)]);
  for (const p of PILLARS) paths.add(`/${p.slug}`);
  for (const e of ECOSYSTEM_ENTITIES) {
    if (PILLAR_SET.has(e.pillar)) paths.add(`/${e.pillar as PillarType}/${e.slug}`);
  }
  for (const t of TOPIC_DOMAINS) paths.add(`/topics/${t.slug}`);
  for (const r of REGIONS) paths.add(`/regions/${r.slug}`);
  for (const j of JOURNAL_POSTS) paths.add(`/journal/${j.slug}`);
  for (const c of CITIES) paths.add(`/explore/${c.countrySlug}/${c.slug}`);
  for (const e of EVENTS) paths.add(`/events/${e.slug}`);
  for (const p of PRACTICES) paths.add(`/practices/${p.slug}`);
  for (const o of ORGANIZATIONS) paths.add(`/organizations/${o.slug}`);
  return [...paths];
}
