import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, ExternalLink, MapPin } from 'lucide-react';
import { CATEGORIES, CITIES, ORGANIZATIONS } from '../data/openatureData';
import type { BookmarkItem, CategorySlug } from '../types/domain';
import { filterOrganizations } from '../lib/directory';
import { CategoryLine, ProvenanceMeta } from '../components/EditorialMeta';
import { SelectField } from '../components/SelectField';

interface OrganizationsPageProps {
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const OrganizationsPage: React.FC<OrganizationsPageProps> = ({
  isBookmarked,
  toggleBookmark,
}) => {
  const [citySlug, setCitySlug] = useState('all');
  const [category, setCategory] = useState<CategorySlug | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'source_checked' | 'research_lead'>('all');

  const items = useMemo(() => {
    const base = filterOrganizations(ORGANIZATIONS, CITIES, { citySlug, category });
    if (statusFilter === 'all') return base;
    return base.filter((o) => o.verificationStatus === statusFilter);
  }, [citySlug, category, statusFilter]);

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-32 pb-24">
      <section className="mx-auto max-w-[1440px] px-6 md:px-12 pb-10 border-b border-[#111111]/20">
        <p className="text-xs uppercase tracking-[0.18em] text-[#5A5A55]">
          Source-aware directory
        </p>
        <h1 className="mt-2 font-editorial text-5xl sm:text-6xl leading-[1.02]">
          Organizations &amp; Initiatives
        </h1>
        <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5A5A55]">
          Community groups, social enterprises, farms, research institutes, and ecological spaces
          across Asia. Report-derived research leads are explicitly labeled—never presented as
          verified partnerships or sustainability endorsements.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3 pt-6 border-t border-[#111111]/12">
          <SelectField
            id="orgs-city"
            label="City hub"
            value={citySlug}
            onChange={(val) => setCitySlug(val)}
            options={[
              { value: 'all', label: `All cities (${CITIES.length})` },
              ...CITIES.map((c) => ({ value: c.slug, label: `${c.name} (${c.country})` })),
            ]}
          />

          <SelectField
            id="orgs-category"
            label="Category"
            value={category}
            onChange={(val) => setCategory(val as CategorySlug | 'all')}
            options={[
              { value: 'all', label: 'All categories' },
              ...CATEGORIES.map((cat) => ({ value: cat.slug, label: cat.name })),
            ]}
          />

          <SelectField
            id="orgs-status"
            label="Provenance level"
            value={statusFilter}
            onChange={(val) =>
              setStatusFilter(val as 'all' | 'source_checked' | 'research_lead')
            }
            options={[
              { value: 'all', label: `All records (${ORGANIZATIONS.length})` },
              { value: 'source_checked', label: 'Source reviewed (direct website check)' },
              { value: 'research_lead', label: 'Research leads (4P’s 2025 Report)' },
            ]}
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 md:px-12 pt-10">
        <div className="mb-4 text-xs font-mono text-[#5A5A55] tabular-nums">
          Showing {items.length} of {ORGANIZATIONS.length} records
        </div>

        <div className="divide-y divide-[#111111]/18 border-y border-[#111111]/18 bg-white/80">
          {items.map((org) => {
            const saved = isBookmarked('organization', org.slug);
            return (
              <div
                key={org.slug}
                className="grid gap-5 p-6 lg:grid-cols-[1.6fr_0.85fr_1fr_auto] lg:items-center hover:bg-[#ECECE7]/40 transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <CategoryLine categorySlug={org.categories[0]} />
                    <span className="text-xs text-[#5A5A55]">{org.type}</span>
                  </div>
                  <Link
                    to={`/organizations/${org.slug}`}
                    className="mt-2 block font-editorial text-2xl sm:text-3xl text-[#111111] hover:text-[#111111]"
                  >
                    {org.name}
                  </Link>
                  <p className="mt-1.5 text-sm text-[#5A5A55] leading-relaxed">{org.summary}</p>
                </div>

                <div className="text-xs text-[#111111]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-[#5A5A55]" aria-hidden="true" />
                    <span>
                      {org.cityLabel}, {org.country}
                    </span>
                  </span>
                </div>

                <div className="space-y-1">
                  <ProvenanceMeta
                    verificationStatus={org.verificationStatus}
                    checkedDate={org.sources[0]?.checkedDate}
                  />
                  {org.sources[0]?.reportCitation && (
                    <div className="text-[0.7rem] text-[#5A5A55]">
                      {org.sources[0].reportCitation}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3 lg:justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        type: 'organization',
                        slug: org.slug,
                        title: org.name,
                        subtitle: `${org.cityLabel}, ${org.country}`,
                      })
                    }
                    aria-label={saved ? `Remove ${org.name} from saved` : `Save ${org.name}`}
                    className={`p-2 cursor-pointer ${
                      saved ? 'text-[#111111]' : 'text-[#5A5A55] hover:text-[#111111]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                  </button>
                  {org.websiteUrl && (
                    <a
                      href={org.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${org.name} official website`}
                      className="p-2 text-[#5A5A55] hover:text-[#111111]"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  <Link
                    to={`/organizations/${org.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:underline whitespace-nowrap"
                  >
                    <span>Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
