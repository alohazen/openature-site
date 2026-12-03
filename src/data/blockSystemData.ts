import { ECOSYSTEM_ENTITIES, PILLARS, TOPIC_DOMAINS } from './ecosystemData';
import { WORKBOOK_STAGING_SUMMARY, WORKBOOK_TOTAL_ENTRIES } from './openatureData';

export type BlockCategory =
  | 'navigation'
  | 'cards'
  | 'editorial'
  | 'monetization'
  | 'primitives';

export interface BlockCategoryMeta {
  id: BlockCategory;
  label: string;
  description: string;
}

export interface SystemBlockSpec {
  id: string;
  name: string;
  category: BlockCategory;
  purpose: string;
  repeatLocations: { label: string; detail: string }[];
  consistencyRules: { label: string; detail: string }[];
  dataSource: string;
  surface: 'light' | 'dark' | 'adaptive';
}

export interface DatabaseCoverageSummary {
  totalSourceRecords: number;
  publicPreviewRecords: number;
  lockedFullAccessRecords: number;
  publicRatioPercent: number;
  pillarCount: number;
  topicCount: number;
  sheets: { sheet: string; entries: number; role: string }[];
}

export function computeDatabaseCoverage(): DatabaseCoverageSummary {
  const totalSourceRecords = WORKBOOK_TOTAL_ENTRIES;
  const publicPreviewRecords = ECOSYSTEM_ENTITIES.length;
  const lockedFullAccessRecords = Math.max(0, totalSourceRecords - publicPreviewRecords);
  const publicRatioPercent =
    totalSourceRecords > 0
      ? Math.max(1, Math.round((publicPreviewRecords / totalSourceRecords) * 100))
      : 0;

  return {
    totalSourceRecords,
    publicPreviewRecords,
    lockedFullAccessRecords,
    publicRatioPercent,
    pillarCount: PILLARS.length,
    topicCount: TOPIC_DOMAINS.length,
    sheets: WORKBOOK_STAGING_SUMMARY.map((s) => ({
      sheet: s.sheet,
      entries: s.entries,
      role: s.mappedRole,
    })),
  };
}

export const BLOCK_CATEGORIES: BlockCategoryMeta[] = [
  {
    id: 'navigation',
    label: 'Gateways & Navigation',
    description: 'Top-level entry points, hover menus, and regional orientation rails.',
  },
  {
    id: 'cards',
    label: 'Discovery Cards',
    description: 'Repeatable card variants for pillars, profiles, topics, experiences, and research.',
  },
  {
    id: 'editorial',
    label: 'Editorial & Governance',
    description: 'Journal story strips, manifesto plates, and community contribution splits.',
  },
  {
    id: 'monetization',
    label: 'Data Coverage & Payment',
    description: 'Source inventory transparency meters, inline paywalls, and paid access tiers.',
  },
  {
    id: 'primitives',
    label: 'Core Primitives',
    description: 'Icons, single-badge evidence indicators, and tree-branch enumerations.',
  },
];

export const BLOCK_CATALOG: SystemBlockSpec[] = [
  {
    id: 'BLK-01',
    name: 'Editorial Hero Gateway',
    category: 'navigation',
    purpose: 'Establish brand positioning immediately with clean display typography and 3 focused actions—zero search input clutter.',
    repeatLocations: [
      { label: 'Homepage (/)', detail: 'Primary above-the-fold gateway' },
      { label: 'Regional Hubs', detail: 'Adapted with local photography' },
    ],
    consistencyRules: [
      { label: 'Zero highlight boxes', detail: 'Clean white editorial type on dark scrim' },
      { label: 'Max 3 CTAs', detail: 'Primary mint, secondary outline, text link' },
    ],
    dataSource: 'REGIONS + MEDIA_ASSETS',
    surface: 'dark',
  },
  {
    id: 'BLK-02',
    name: 'Hover 6-Pillar Mega-Menu',
    category: 'navigation',
    purpose: 'Provide instant zero-click discovery across all six ecosystem pillars and five regional markets from any page.',
    repeatLocations: [
      { label: 'Global Header', detail: 'Hover-open with 140ms leave grace timer' },
      { label: 'Mobile Drawer', detail: '2×3 icon grid accordion' },
    ],
    consistencyRules: [
      { label: 'Icon + number', detail: 'Circular PillarIcon paired with index count' },
      { label: 'Zero prose', detail: 'Title + single-line tagline only' },
    ],
    dataSource: 'PILLARS + REGIONS + ECOSYSTEM_ENTITIES',
    surface: 'light',
  },
  {
    id: 'BLK-03',
    name: 'Pillar Tree Enumeration Card',
    category: 'cards',
    purpose: 'Introduce each ecosystem pillar with scannable sub-categories instead of walls of descriptive text.',
    repeatLocations: [
      { label: 'Homepage Section 2', detail: '3×2 gallery matrix' },
      { label: 'Discover Overview', detail: 'Optional top entry grid' },
    ],
    consistencyRules: [
      { label: 'Circular icon header', detail: 'PillarIcon + bold title + muted count' },
      { label: '3 tree branches max', detail: 'Bold lead phrase + muted qualifier' },
    ],
    dataSource: 'PILLARS + PILLAR_BRANCHES',
    surface: 'light',
  },
  {
    id: 'BLK-04',
    name: 'Minimal Entity Card (Homepage)',
    category: 'cards',
    purpose: 'Surface featured profiles cleanly on overview pages—deferring full prose descriptions to the entity detail page.',
    repeatLocations: [
      { label: 'Homepage Featured', detail: '4-column editorial shelf' },
      { label: 'Related Entities', detail: 'Cross-pillar links on detail pages' },
    ],
    consistencyRules: [
      { label: 'Zero summary prose', detail: 'Only photo, pillar icon, title, locality, 1 topic chip' },
      { label: 'Strictly 1 badge', detail: 'Unified EvidenceBadge in card footer' },
    ],
    dataSource: 'ECOSYSTEM_ENTITIES (minimal=true)',
    surface: 'light',
  },
  {
    id: 'BLK-05',
    name: 'Full Directory Entity Card',
    category: 'cards',
    purpose: 'Support comparison and filtering inside dedicated directory and search views with bookmarking and short summary.',
    repeatLocations: [
      { label: 'Pillar Directories', detail: '/businesses, /people, /places, /communities' },
      { label: 'Global Search', detail: '/discover and /search result grids' },
    ],
    consistencyRules: [
      { label: 'Hairline container', detail: '1px border-[#111111]/12, soft hover elevation' },
      { label: 'Strictly 1 badge', detail: 'Never stack 2–3 status pills' },
    ],
    dataSource: 'ECOSYSTEM_ENTITIES (minimal=false)',
    surface: 'light',
  },
  {
    id: 'BLK-06',
    name: 'Dark Research Archive Card',
    category: 'cards',
    purpose: 'Visually separate evidence reports, research collections, and field guides from directory profiles on carbon dark surfaces.',
    repeatLocations: [
      { label: 'Homepage Section 5', detail: 'From Our Research carbon band' },
      { label: 'Knowledge Library', detail: '/knowledge featured shelf' },
    ],
    consistencyRules: [
      { label: 'Carbon surface', detail: '#141414 card on #0E0E0E section' },
      { label: 'Mint metadata', detail: '#B7F0B1 icon & Profile link' },
    ],
    dataSource: 'ECOSYSTEM_ENTITIES (pillar="knowledge", dark=true)',
    surface: 'dark',
  },
  {
    id: 'BLK-07',
    name: 'Compact Experience Card',
    category: 'cards',
    purpose: 'Present verified dates, schedules, and illustrative sample workshops cleanly without bulky cover imagery.',
    repeatLocations: [
      { label: 'Homepage Section 6', detail: '2-column ongoing experiences list' },
      { label: 'Region Hub Pages', detail: 'Upcoming local participation shelf' },
    ],
    consistencyRules: [
      { label: 'No fictional dates', detail: 'Explicit schedule or Preview entry badge' },
      { label: 'Compact padding', detail: 'Text-first metadata + single badge' },
    ],
    dataSource: 'ECOSYSTEM_ENTITIES (pillar="experiences", compact=true)',
    surface: 'light',
  },
  {
    id: 'BLK-08',
    name: 'Priority Topic Tree Card',
    category: 'cards',
    purpose: 'Map the 10 controlled sustainability domains with color-coded rules and 3-branch subtopic previews.',
    repeatLocations: [
      { label: 'Homepage Section 4', detail: '6 launch-priority domains' },
      { label: 'Topics Index (/topics)', detail: 'All 10 controlled domains' },
    ],
    consistencyRules: [
      { label: '3px semantic rule', detail: 'Color rule only — zero SDG icon clutter' },
      { label: 'Tree subtopics', detail: '3 concise branches replace paragraph definition' },
    ],
    dataSource: 'TOPIC_DOMAINS',
    surface: 'light',
  },
  {
    id: 'BLK-09',
    name: 'Minimal Journal Story Strip',
    category: 'editorial',
    purpose: 'Highlight chronological field stories and research notes clearly distinct from evergreen Knowledge guides.',
    repeatLocations: [
      { label: 'Homepage Section 3', detail: '3-column horizontal strip below profiles' },
      { label: 'Topic & Region Pages', detail: 'Related editorial reading strip' },
    ],
    consistencyRules: [
      { label: 'Header + metadata only', detail: 'Category · Date · Read time + Title' },
      { label: 'Soft vertical dividers', detail: 'divide-[#111111]/10 instead of stark black' },
    ],
    dataSource: 'JOURNAL_POSTS',
    surface: 'light',
  },
  {
    id: 'BLK-10',
    name: 'Dataset Coverage & Source Meter',
    category: 'monetization',
    purpose: 'Show buyers the true size of the Openature dataset (769 indexed source records vs. 23 public preview records) so value is unmistakable.',
    repeatLocations: [
      { label: 'Directory Footers', detail: 'Bottom of /businesses, /discover, /knowledge' },
      { label: 'For Business (/for-business)', detail: 'Above paid plans & sample shortlist' },
    ],
    consistencyRules: [
      { label: 'Honest separation', detail: 'Distinguish public preview from full dataset' },
      { label: 'Sheet breakdown', detail: 'Tree-branch counts per workbook source sheet' },
    ],
    dataSource: 'WORKBOOK_STAGING_SUMMARY + ECOSYSTEM_ENTITIES',
    surface: 'dark',
  },
  {
    id: 'BLK-11',
    name: 'Inline Locked Database Paywall',
    category: 'monetization',
    purpose: 'Convert B2B researchers at the exact point of discovery by pairing verified public sample rows with blurred locked database records.',
    repeatLocations: [
      { label: 'For Business (/for-business)', detail: 'Thailand supplier shortlist preview' },
      { label: 'Directory & Topic Views', detail: 'After public preview rows when gated data exists' },
    ],
    consistencyRules: [
      { label: 'Show value first', detail: '3 real source-linked rows above the fold' },
      { label: 'Transparent count', detail: 'State exact locked record count & export formats' },
    ],
    dataSource: 'SAMPLE_SHORTLIST_ROWS + WORKBOOK_TOTAL_ENTRIES',
    surface: 'light',
  },
  {
    id: 'BLK-12',
    name: 'Tiered Database & Research Payment Cards',
    category: 'monetization',
    purpose: 'Present clear, non-pushy purchasing options: Free Public Explorer, Full Database Access, and Custom Human-Reviewed Research.',
    repeatLocations: [
      { label: 'For Business (/for-business)', detail: 'Primary commercial conversion section' },
      { label: 'Database Access Modal', detail: 'Triggered from Locked Database Paywall' },
    ],
    consistencyRules: [
      { label: 'Tree-branch inclusions', detail: 'Scannable deliverables — zero checkmark bloat' },
      { label: 'Editorial firewall', detail: 'Explicit "Zero pay-to-rank" trust note' },
    ],
    dataSource: 'Pricing tiers + WORKBOOK_TOTAL_ENTRIES',
    surface: 'light',
  },
  {
    id: 'BLK-13',
    name: 'Six Pillar Icon System',
    category: 'primitives',
    purpose: 'Give each of the six pillars an unmistakable geometric visual cue across headers, cards, directory filters, and footers.',
    repeatLocations: [
      { label: 'Header Mega-Menu', detail: 'Framed circular icon badge' },
      { label: 'Cards & Switchers', detail: 'Inline 14px crisp icon beside label' },
    ],
    consistencyRules: [
      { label: '1:1 pillar mapping', detail: 'Businesses, People, Places, Communities, Experiences, Knowledge' },
      { label: 'Consistent stroke', detail: '1.85px stroke width across all 6 icons' },
    ],
    dataSource: 'PillarIcon.tsx',
    surface: 'adaptive',
  },
  {
    id: 'BLK-14',
    name: 'Single-Badge Humanized Status System',
    category: 'primitives',
    purpose: 'Translate backend verification states into four plain-English badges (Verified, From source, Needs review, Outdated) while enforcing strictly ONE badge per card.',
    repeatLocations: [
      { label: 'Every Entity Card', detail: 'Footer left slot' },
      { label: 'B2B Shortlist Rows', detail: 'Row header right slot' },
    ],
    consistencyRules: [
      { label: 'Humanized vocabulary', detail: 'Verified · From source · Needs review · Outdated' },
      { label: 'Never stack pills', detail: 'Max 1 badge per card enforced in code & tests' },
    ],
    dataSource: 'EvidenceBadge.tsx + resolveSingleEvidenceBadge()',
    surface: 'adaptive',
  },
  {
    id: 'BLK-15',
    name: 'Tree-Branch Enumeration Connector',
    category: 'primitives',
    purpose: 'Replace dense card paragraphs with scannable parent-to-child rounded-L hierarchies using solid non-overlapping light-grey lines.',
    repeatLocations: [
      { label: 'Six Pillars Matrix', detail: '3 child sub-sectors per pillar' },
      { label: 'Topics & Pricing Cards', detail: 'Subtopics and tier deliverables' },
    ],
    consistencyRules: [
      { label: 'Lead + qualifier', detail: 'Bold primary phrase + muted secondary detail' },
      { label: 'Solid non-overlapping grey', detail: 'Solid #D6D6D0 light · #3A3A3A dark' },
    ],
    dataSource: 'TreeBranchList.tsx',
    surface: 'adaptive',
  },
  {
    id: 'BLK-16',
    name: 'Person Portrait & LinkedIn Card',
    category: 'cards',
    purpose: 'Visually distinguish human practitioners from businesses using a compact circular LinkedIn-style headshot, affiliation line, and borderless detail profile.',
    repeatLocations: [
      { label: 'People Directory (/people)', detail: 'Circular portrait card grid' },
      { label: 'Person Detail (/people/:slug)', detail: 'LinkedIn hero + calm borderless blocks' },
    ],
    consistencyRules: [
      { label: 'Circular headshot', detail: 'object-top framing distinct from 16:10 businesses' },
      { label: 'Direct LinkedIn link', detail: 'Explicit institutional or LinkedIn action' },
    ],
    dataSource: 'ECOSYSTEM_ENTITIES (pillar="people")',
    surface: 'adaptive',
  },
  {
    id: 'BLK-17',
    name: 'Wikipedia-Style Article Interlinks',
    category: 'editorial',
    purpose: 'Turn Journal stories into cross-pillar discovery pathways using inline PillarIcon links with hover preview cards plus a bottom ecosystem index.',
    repeatLocations: [
      { label: 'Journal Articles (/journal/:slug)', detail: 'Inline prose links + bottom pillar index' },
      { label: 'Knowledge Guides', detail: 'Cross-referenced profile mentions' },
    ],
    consistencyRules: [
      { label: 'Icon + subtle underline', detail: 'No bulky pill clutter inside reading prose' },
      { label: 'Bottom pillar index', detail: 'Grouped by Businesses, People, Places, Knowledge' },
    ],
    dataSource: 'ArticleInterlinkText.tsx + JOURNAL_POSTS',
    surface: 'adaptive',
  },
];
