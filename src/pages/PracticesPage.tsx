import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark } from 'lucide-react';
import { CATEGORIES, PRACTICES } from '../data/openatureData';
import type { BookmarkItem, CategorySlug } from '../types/domain';
import { filterPractices } from '../lib/directory';
import { CategoryLine } from '../components/EditorialMeta';
import { EditorialImage } from '../components/EditorialImage';

interface PracticesPageProps {
  isBookmarked: (type: BookmarkItem['type'], slug: string) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
}

export const PracticesPage: React.FC<PracticesPageProps> = ({ isBookmarked, toggleBookmark }) => {
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | 'all'>('all');

  const items = useMemo(
    () => filterPractices(PRACTICES, { category: selectedCategory }),
    [selectedCategory]
  );

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-32 pb-24">
      <section className="mx-auto max-w-[1440px] px-6 md:px-12 pb-10 border-b border-[#111111]/20">
        <p className="text-xs uppercase tracking-[0.18em] text-[#5A5A55]">
          Evergreen learning library
        </p>
        <h1 className="mt-2 font-editorial text-5xl sm:text-6xl leading-[1.02]">
          Practices Library
        </h1>
        <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5A5A55]">
          Evergreen guides explaining how local sustainability practices actually work, their
          cultural roots across Asia, and responsible ways to start—even when no dated event is
          scheduled nearby.
        </p>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 pt-5 border-t border-[#111111]/12">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 text-xs uppercase tracking-[0.12em] cursor-pointer transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#111111] text-white'
                : 'bg-white border border-[#111111]/18 text-[#111111] hover:bg-[#ECECE7]'
            }`}
          >
            All practices ({PRACTICES.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs cursor-pointer transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-[#111111] text-white'
                  : 'bg-white border border-[#111111]/18 text-[#111111] hover:bg-[#ECECE7]'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0"
                style={{ backgroundColor: cat.sdgColor }}
              />
              <span>{cat.shortName}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Hairline-divided editorial grid */}
      <section className="mx-auto max-w-[1440px] px-6 md:px-12 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#111111]/25">
          {items.map((practice) => {
            const saved = isBookmarked('practice', practice.slug);
            return (
              <article
                key={practice.slug}
                className="border-r border-b border-[#111111]/25 bg-[#F6F6F3] hover:bg-[#ECECE7]/55 transition-colors flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <CategoryLine categorySlug={practice.category} />
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#5A5A55]">{practice.number}</span>
                      <button
                        type="button"
                        onClick={() =>
                          toggleBookmark({
                            type: 'practice',
                            slug: practice.slug,
                            title: practice.title,
                            subtitle: practice.formats[0],
                          })
                        }
                        aria-label={saved ? `Remove ${practice.title} from saved` : `Save ${practice.title}`}
                        className={`p-1 cursor-pointer ${
                          saved ? 'text-[#111111]' : 'text-[#5A5A55] hover:text-[#111111]'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  <Link to={`/practices/${practice.slug}`} className="group block">
                    <div className="aspect-[4/4.2] overflow-hidden bg-[#ECECE7]">
                      <EditorialImage
                        src={practice.image}
                        alt={practice.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <h2 className="mt-5 font-editorial text-2xl leading-snug text-[#111111] group-hover:text-[#111111] transition-colors">
                      {practice.title}
                    </h2>
                  </Link>

                  <p className="mt-2 text-xs leading-relaxed text-[#5A5A55]">{practice.subtitle}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#111111]/12 flex items-center justify-between text-xs">
                  <span className="text-[#5A5A55]">{practice.formats.slice(0, 2).join(' · ')}</span>
                  <Link
                    to={`/practices/${practice.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#111111] hover:underline shrink-0"
                  >
                    <span>Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
