import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Trash2 } from 'lucide-react';
import type { BookmarkItem } from '../types/domain';

interface SavedPageProps {
  bookmarks: BookmarkItem[];
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
  clearBookmarks: () => void;
}

const PILLAR_TYPES = new Set([
  'businesses',
  'people',
  'places',
  'communities',
  'experiences',
  'knowledge',
]);

export const SavedPage: React.FC<SavedPageProps> = ({
  bookmarks,
  toggleBookmark,
  clearBookmarks,
}) => {
  const getHref = (item: BookmarkItem) => {
    if (PILLAR_TYPES.has(item.type)) return `/${item.type}/${item.slug}`;
    if (item.type === 'event') return `/events/${item.slug}`;
    if (item.type === 'practice') return `/practices/${item.slug}`;
    return `/organizations/${item.slug}`;
  };

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[1040px] px-6 md:px-10">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#111111] pb-8">
          <div>
            <span className="inline-block bg-[#9AB2FF]/45 text-[#111111] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
              Local browser bookmarks · No account needed
            </span>
            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04]">
              Saved Records
            </h1>
          </div>

          {bookmarks.length > 0 && (
            <button
              type="button"
              onClick={clearBookmarks}
              className="font-mono text-xs uppercase tracking-[0.12em] text-[#5A5A55] hover:text-[#B91C1C] underline underline-offset-4 cursor-pointer"
            >
              Clear all ({bookmarks.length})
            </button>
          )}
        </header>

        {bookmarks.length === 0 ? (
          <div className="mt-12 border border-[#111111] bg-[#FFFFFF] p-10 text-center">
            <h2 className="font-editorial text-3xl text-[#111111]">Nothing saved yet.</h2>
            <p className="mt-3 mx-auto max-w-md text-sm text-[#5A5A55]">
              Bookmark businesses, people, places, communities, experiences, or knowledge guides
              while browsing—they stay saved privately in your browser without requiring sign-up.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/discover"
                className="px-6 py-3 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] border border-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
              >
                Discover ecosystem
              </Link>
              <Link
                to="/businesses"
                className="px-6 py-3 border border-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#ECECE7] transition-colors"
              >
                Browse businesses
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-[#111111]/15 border border-[#111111] bg-[#FFFFFF]">
            {bookmarks.map((item) => (
              <div
                key={`${item.type}-${item.slug}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 hover:bg-[#F6F6F3] transition-colors"
              >
                <div>
                  <span className="inline-block bg-[#ECECE7] text-[#111111] px-2 py-0.5 text-[0.68rem] font-mono uppercase tracking-[0.12em]">
                    {item.type}
                  </span>
                  <Link
                    to={getHref(item)}
                    className="block mt-2 font-editorial text-2xl text-[#111111] hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-[#5A5A55] mt-0.5">{item.subtitle}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <Link
                    to={getHref(item)}
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:underline"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        type: item.type,
                        slug: item.slug,
                        title: item.title,
                        subtitle: item.subtitle,
                      })
                    }
                    aria-label={`Remove ${item.title} from saved`}
                    className="p-2 text-[#5A5A55] hover:text-[#B91C1C] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
