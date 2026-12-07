import React, { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { DiscoverPage } from './pages/DiscoverPage';
import { PillarDirectoryPage } from './pages/PillarDirectoryPage';
import { EntityDetailPage } from './pages/EntityDetailPage';
import { TopicsIndexPage, TopicDetailPage } from './pages/TopicsPages';
import { RegionDetailPage } from './pages/RegionDetailPage';
import { JournalIndexPage, JournalDetailPage } from './pages/JournalPages';
import { ForBusinessPage } from './pages/ForBusinessPage';
import { ManifestoPage } from './pages/ManifestoPage';
import { MethodologyPage } from './pages/MethodologyPage';
import { AboutPage } from './pages/AboutPage';
import { SubmitPage } from './pages/SubmitPage';
import { SavedPage } from './pages/SavedPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage, CreditsPage, PrivacyPage, TermsPage } from './pages/StaticInfoPages';
import { ExplorePage } from './pages/ExplorePage';
import { CityHubPage } from './pages/CityHubPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { PracticesPage } from './pages/PracticesPage';
import { PracticeDetailPage } from './pages/PracticeDetailPage';
import { OrganizationsPage } from './pages/OrganizationsPage';
import { OrganizationDetailPage } from './pages/OrganizationDetailPage';
import { SystemCatalogPage } from './pages/SystemCatalogPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { getPageMeta } from './seo/meta';
import { useBookmarks } from './hooks/useBookmarks';
import type { PillarType } from './types/ecosystem';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

/** Keep the tab title in sync on client-side navigation (pre-rendered HTML already has it). */
function DocumentTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = getPageMeta(pathname).title;
  }, [pathname]);
  return null;
}

const PILLAR_ROUTES: PillarType[] = [
  'businesses',
  'people',
  'places',
  'communities',
  'experiences',
  'knowledge',
];

export const App: React.FC = () => {
  const { bookmarks, isBookmarked, toggleBookmark, clearBookmarks } = useBookmarks();
  const location = useLocation();
  const isStandaloneSystem = location.pathname.startsWith('/system');

  if (isStandaloneSystem) {
    return (
      <>
        <ScrollToTop />
        <DocumentTitle />
        <Routes>
          <Route path="/system" element={<SystemCatalogPage />} />
          <Route path="/system/*" element={<SystemCatalogPage />} />
        </Routes>
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F3] text-[#111111]">
      <ScrollToTop />
      <DocumentTitle />
      <Header savedCount={bookmarks.length} />

      <main className="flex-1">
        <Routes>
          {/* Primary Editorial Gateway */}
          <Route path="/" element={<HomePage />} />

          {/* Unified Ecosystem Discovery & Search */}
          <Route
            path="/discover"
            element={
              <DiscoverPage
                mode="discover"
                isBookmarked={isBookmarked}
                toggleBookmark={toggleBookmark}
              />
            }
          />
          <Route
            path="/search"
            element={
              <DiscoverPage
                mode="search"
                isBookmarked={isBookmarked}
                toggleBookmark={toggleBookmark}
              />
            }
          />

          {/* Six Ecosystem Pillars: Directory + Canonical Detail */}
          {PILLAR_ROUTES.map((pillar) => (
            <React.Fragment key={pillar}>
              <Route
                path={`/${pillar}`}
                element={
                  <PillarDirectoryPage
                    pillar={pillar}
                    isBookmarked={isBookmarked}
                    toggleBookmark={toggleBookmark}
                  />
                }
              />
              <Route
                path={`/${pillar}/:slug`}
                element={
                  <EntityDetailPage
                    pillar={pillar}
                    isBookmarked={isBookmarked}
                    toggleBookmark={toggleBookmark}
                  />
                }
              />
            </React.Fragment>
          ))}

          {/* Controlled 10-Domain Topic Taxonomy */}
          <Route path="/topics" element={<TopicsIndexPage />} />
          <Route
            path="/topics/:slug"
            element={
              <TopicDetailPage isBookmarked={isBookmarked} toggleBookmark={toggleBookmark} />
            }
          />

          {/* Regional Ecosystem Hubs */}
          <Route
            path="/regions/:slug"
            element={
              <RegionDetailPage isBookmarked={isBookmarked} toggleBookmark={toggleBookmark} />
            }
          />

          {/* Editorial Journal (distinct from Knowledge Library) */}
          <Route path="/journal" element={<JournalIndexPage />} />
          <Route path="/journal/:slug" element={<JournalDetailPage />} />

          {/* For Business Commercial & Planned Data Path */}
          <Route path="/for-business" element={<ForBusinessPage section="overview" />} />
          <Route path="/for-business/research" element={<ForBusinessPage section="research" />} />
          <Route
            path="/for-business/intelligence"
            element={<ForBusinessPage section="intelligence" />}
          />
          <Route path="/for-business/data" element={<ForBusinessPage section="data" />} />

          {/* Manifesto, Methodology, About, Submission & Governance */}
          <Route path="/manifesto" element={<ManifestoPage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/submit" element={<SubmitPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/credits" element={<CreditsPage />} />

          {/* Bookmarks & Protected Editorial Queue */}
          <Route
            path="/saved"
            element={
              <SavedPage
                bookmarks={bookmarks}
                toggleBookmark={toggleBookmark}
                clearBookmarks={clearBookmarks}
              />
            }
          />
          <Route path="/admin" element={<AdminPage />} />

          {/* Legacy Directory Routes (preserved for backwards compatibility) */}
          <Route
            path="/explore"
            element={
              <ExplorePage isBookmarked={isBookmarked} toggleBookmark={toggleBookmark} />
            }
          />
          <Route path="/explore/:country/:city" element={<CityHubPage />} />
          <Route
            path="/events"
            element={<EventsPage isBookmarked={isBookmarked} toggleBookmark={toggleBookmark} />}
          />
          <Route
            path="/events/:slug"
            element={
              <EventDetailPage isBookmarked={isBookmarked} toggleBookmark={toggleBookmark} />
            }
          />
          <Route
            path="/practices"
            element={
              <PracticesPage isBookmarked={isBookmarked} toggleBookmark={toggleBookmark} />
            }
          />
          <Route
            path="/practices/:slug"
            element={
              <PracticeDetailPage isBookmarked={isBookmarked} toggleBookmark={toggleBookmark} />
            }
          />
          <Route
            path="/organizations"
            element={
              <OrganizationsPage isBookmarked={isBookmarked} toggleBookmark={toggleBookmark} />
            }
          />
          <Route
            path="/organizations/:slug"
            element={
              <OrganizationDetailPage
                isBookmarked={isBookmarked}
                toggleBookmark={toggleBookmark}
              />
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};

export default App;
