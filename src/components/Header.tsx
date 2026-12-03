import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Bookmark, ChevronDown, Menu, Search, X } from 'lucide-react';
import { ECOSYSTEM_ENTITIES, PILLARS, REGIONS } from '../data/ecosystemData';
import { useBookmarks } from '../hooks/useBookmarks';
import { PillarIcon } from './PillarIcon';

interface HeaderProps {
  savedCount?: number;
}

export const Header: React.FC<HeaderProps> = ({ savedCount: savedCountProp }) => {
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileDiscoverOpen, setMobileDiscoverOpen] = useState(true);

  const location = useLocation();
  const navigate = useNavigate();
  const { bookmarks } = useBookmarks();
  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const closeDiscoverTimerRef = useRef<number | null>(null);

  const savedCount = savedCountProp ?? bookmarks.length;

  const clearCloseTimer = () => {
    if (closeDiscoverTimerRef.current !== null) {
      window.clearTimeout(closeDiscoverTimerRef.current);
      closeDiscoverTimerRef.current = null;
    }
  };

  const openDiscoverOnHover = () => {
    clearCloseTimer();
    setSearchOpen(false);
    setDiscoverOpen(true);
  };

  const scheduleCloseDiscover = () => {
    clearCloseTimer();
    closeDiscoverTimerRef.current = window.setTimeout(() => {
      setDiscoverOpen(false);
    }, 140);
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    clearCloseTimer();
    setDiscoverOpen(false);
    setSearchOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearCloseTimer();
        setDiscoverOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        clearCloseTimer();
        setDiscoverOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const isDiscoverActive =
    location.pathname.startsWith('/discover') ||
    PILLARS.some((p) => location.pathname.startsWith(`/${p.slug}`)) ||
    location.pathname.startsWith('/regions');

  const navItems = [
    { label: 'Topics', to: '/topics' },
    { label: 'Journal', to: '/journal' },
    { label: 'For Business', to: '/for-business' },
    { label: 'Manifesto', to: '/manifesto' },
  ];

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-50 bg-[#FFFFFF]/95 backdrop-blur-md text-[#111111] border-b border-[#111111]/12"
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
          {/* Zone 1: Crisp Architectural Wordmark */}
          <Link
            to="/"
            aria-label="Openature Home"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center bg-[#111111] text-[#FFFFFF] font-mono text-xs font-bold tracking-tight transition-colors group-hover:bg-[#B7F0B1] group-hover:text-[#111111]"
            >
              ON
            </span>
            <span className="font-mono text-[0.95rem] font-semibold tracking-[0.18em] uppercase text-[#111111]">
              OPENATURE
            </span>
          </Link>

          {/* Zone 2: Clean Primary Navigation (5 concise items, single-line) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 xl:gap-8 h-full"
          >
            {/* Discover Hover + Click Menu Trigger */}
            <div
              className="h-full flex items-center"
              onMouseEnter={openDiscoverOnHover}
              onMouseLeave={scheduleCloseDiscover}
            >
              <button
                type="button"
                onClick={() => {
                  clearCloseTimer();
                  setSearchOpen(false);
                  setDiscoverOpen((prev) => !prev);
                }}
                aria-expanded={discoverOpen}
                aria-controls="openature-discover-mega"
                className={`inline-flex items-center gap-1.5 h-10 font-mono text-[0.75rem] uppercase tracking-[0.1em] whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
                  discoverOpen || isDiscoverActive
                    ? 'border-[#111111] text-[#111111] font-semibold'
                    : 'border-transparent text-[#5A5A55] hover:text-[#111111]'
                }`}
              >
                <span>Discover</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                    discoverOpen ? 'rotate-180 text-[#111111]' : 'text-[#5A5A55]'
                  }`}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
            </div>

            {navItems.map((item) => {
              const active = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onMouseEnter={() => {
                    clearCloseTimer();
                    setDiscoverOpen(false);
                  }}
                  className={`inline-flex items-center h-10 font-mono text-[0.75rem] uppercase tracking-[0.1em] whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
                    active
                      ? 'border-[#111111] text-[#111111] font-semibold'
                      : 'border-transparent text-[#5A5A55] hover:text-[#111111]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Crisp Aligned Utility & Primary CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                clearCloseTimer();
                setDiscoverOpen(false);
                setSearchOpen((prev) => !prev);
              }}
              aria-expanded={searchOpen}
              aria-controls="openature-header-search"
              aria-label="Search Openature"
              className={`inline-flex h-9 w-9 items-center justify-center border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
                searchOpen
                  ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                  : 'border-[#111111]/15 text-[#111111] hover:border-[#111111]/50 hover:bg-[#F6F6F3]'
              }`}
            >
              {searchOpen ? (
                <X className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              ) : (
                <Search className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              )}
            </button>

            <Link
              to="/saved"
              aria-label={`Saved records (${savedCount})`}
              className="hidden sm:inline-flex h-9 items-center justify-center gap-1.5 px-2.5 border border-[#111111]/15 hover:border-[#111111]/50 hover:bg-[#F6F6F3] font-mono text-xs text-[#111111] transition-colors shrink-0"
            >
              <Bookmark className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span className="tabular-nums">{savedCount}</span>
            </Link>

            <Link
              to="/submit"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 px-4 bg-[#B7F0B1] hover:bg-[#111111] text-[#111111] hover:text-[#FFFFFF] border border-[#111111]/20 hover:border-[#111111] font-mono text-[0.72rem] font-semibold uppercase tracking-[0.08em] whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Join / Contribute</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="openature-mobile-nav"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`lg:hidden inline-flex h-9 w-9 items-center justify-center border border-[#111111]/20 transition-colors cursor-pointer shrink-0 ${
                mobileOpen
                  ? 'bg-[#B7F0B1] text-[#111111]'
                  : 'bg-[#111111] text-[#FFFFFF] hover:bg-[#B7F0B1] hover:text-[#111111]'
              }`}
            >
              {mobileOpen ? (
                <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Global Search Bar */}
        {searchOpen && (
          <div
            id="openature-header-search"
            className="border-t border-[#111111]/12 bg-[#F6F6F3]"
          >
            <form
              onSubmit={handleGlobalSearch}
              className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-10"
            >
              <Search className="w-4 h-4 text-[#5A5A55] shrink-0" aria-hidden="true" />
              <label htmlFor="global-header-search-input" className="sr-only">
                Search across businesses, people, places, communities, experiences, and knowledge
              </label>
              <input
                ref={searchInputRef}
                id="global-header-search-input"
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search Thailand, HILLKOFF, biomaterials, Patom, เกษตรอินทรีย์, SX2026..."
                className="flex-1 bg-transparent text-sm text-[#111111] placeholder:text-[#5A5A55] focus:outline-none py-1"
              />
              <button
                type="submit"
                className="h-9 px-4 bg-[#111111] hover:bg-[#B7F0B1] text-[#FFFFFF] hover:text-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.1em] whitespace-nowrap cursor-pointer transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Desktop Discover 6-Pillar Mega Menu (Hover + Click Triggered) */}
        {discoverOpen && (
          <div
            id="openature-discover-mega"
            role="region"
            aria-label="Discover six ecosystem pillars"
            onMouseEnter={openDiscoverOnHover}
            onMouseLeave={scheduleCloseDiscover}
            className="hidden lg:block border-t border-[#111111]/12 bg-[#FFFFFF] shadow-[0_20px_48px_rgba(17,17,17,0.12)]"
          >
            <div className="mx-auto max-w-[1440px] grid grid-cols-[1.85fr_1fr]">
              {/* Left: 6 Pillars 3x2 Gallery Grid with Custom Pillar Icons */}
              <div className="p-6 xl:p-8 border-r border-[#111111]/10">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#5A5A55]">
                    Six Ecosystem Pillars
                  </span>
                  <Link
                    to="/discover"
                    className="inline-flex items-center gap-1 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-[#111111] hover:underline underline-offset-4"
                  >
                    <span>Browse All Records ({ECOSYSTEM_ENTITIES.length})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid grid-cols-3 border-t border-l border-[#111111]/10">
                  {PILLARS.map((pillar) => {
                    const count = ECOSYSTEM_ENTITIES.filter((e) => e.pillar === pillar.slug).length;
                    return (
                      <Link
                        key={pillar.slug}
                        to={`/${pillar.slug}`}
                        className="group flex flex-col justify-between border-r border-b border-[#111111]/10 bg-[#FFFFFF] hover:bg-[#F6F6F3] p-4 transition-colors"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <PillarIcon
                                pillar={pillar.slug}
                                framed
                                accentColor={pillar.accentColor}
                                className="w-3.5 h-3.5"
                              />
                              <span className="font-mono text-[0.65rem] font-semibold text-[#5A5A55] tabular-nums">
                                {pillar.number}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 font-mono text-[0.65rem] text-[#5A5A55] tabular-nums">
                              {count}
                              <ArrowUpRight
                                className="w-3 h-3 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                          <div className="mt-3 font-editorial text-lg text-[#111111] group-hover:underline underline-offset-4">
                            {pillar.label}
                          </div>
                          <p className="mt-0.5 font-mono text-[0.66rem] text-[#5A5A55] truncate">
                            {pillar.tagline}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Right: NTS Carbon Panel — Regions & Governance Shortcuts */}
              <div className="bg-[#0E0E0E] text-[#FFFFFF] p-6 xl:p-8 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#B7F0B1] mb-3">
                    Regional Ecosystems
                  </p>
                  <div className="divide-y divide-white/10 border-y border-white/10">
                    {REGIONS.map((region) => (
                      <Link
                        key={region.slug}
                        to={`/regions/${region.slug}`}
                        className="group flex items-center justify-between py-2.5 text-xs hover:text-[#B7F0B1] transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-semibold uppercase tracking-[0.06em]">
                            {region.name}
                          </span>
                          {region.coverageStatus === 'launch_focus' && (
                            <span className="bg-[#B7F0B1] text-[#111111] px-1.5 py-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-[0.06em]">
                              Launch Focus
                            </span>
                          )}
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 shrink-0" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/12 flex items-center justify-between font-mono text-[0.7rem] uppercase tracking-[0.08em] text-white/70">
                  <Link to="/methodology" className="hover:text-[#B7F0B1] transition-colors">
                    Methodology ↗
                  </Link>
                  <Link to="/about" className="hover:text-[#B7F0B1] transition-colors">
                    About ↗
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Full-Height Accessible Drawer */}
      {mobileOpen && (
        <div
          id="openature-mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Openature mobile navigation"
          className="fixed inset-0 z-40 bg-[#0E0E0E] text-[#FFFFFF] overflow-y-auto lg:hidden"
        >
          <div className="px-5 pt-22 pb-12 space-y-8">
            {/* Mobile Search */}
            <form onSubmit={handleGlobalSearch} className="flex border border-white/20 bg-[#161616]">
              <label htmlFor="mobile-search-input" className="sr-only">
                Search Openature
              </label>
              <input
                id="mobile-search-input"
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search businesses, places, topics..."
                className="flex-1 bg-transparent px-3.5 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Run search"
                className="px-4 bg-[#B7F0B1] text-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.08em]"
              >
                Go
              </button>
            </form>

            {/* Mobile Discover Accordion */}
            <div className="border-y border-white/12 py-3">
              <button
                type="button"
                onClick={() => setMobileDiscoverOpen((prev) => !prev)}
                aria-expanded={mobileDiscoverOpen}
                className="flex w-full items-center justify-between py-2 font-editorial text-2xl text-white"
              >
                <span>Discover</span>
                <ChevronDown
                  className={`w-5 h-5 text-[#B7F0B1] transition-transform duration-150 ${
                    mobileDiscoverOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileDiscoverOpen && (
                <div className="mt-2 grid grid-cols-2 gap-2 pb-2">
                  {PILLARS.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/${p.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 border border-white/15 bg-[#161616] px-3 py-2.5 font-mono text-xs uppercase tracking-[0.06em] text-white/90 hover:border-[#B7F0B1] hover:text-[#B7F0B1]"
                    >
                      <PillarIcon pillar={p.slug} className="w-3.5 h-3.5 text-[#B7F0B1] shrink-0" />
                      <span className="truncate">{p.label}</span>
                    </Link>
                  ))}
                  <Link
                    to="/discover"
                    onClick={() => setMobileOpen(false)}
                    className="col-span-2 border border-[#B7F0B1]/40 px-3 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-[#B7F0B1] flex items-center justify-between"
                  >
                    <span>Browse All Six Pillars</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>

            {/* Primary Links */}
            <nav aria-label="Mobile sections" className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="font-editorial text-2xl text-white hover:text-[#B7F0B1] py-1"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/regions/thailand"
                onClick={() => setMobileOpen(false)}
                className="font-editorial text-2xl text-white hover:text-[#B7F0B1] py-1"
              >
                Thailand Ecosystem
              </Link>
            </nav>

            {/* Secondary Governance & Action Links */}
            <div className="pt-4 pb-6 border-t border-white/15 space-y-4">
              <Link
                to="/submit"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 bg-[#B7F0B1] text-[#111111] py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em]"
              >
                <span>Join / Contribute an Entry</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs uppercase tracking-[0.08em] text-white/65">
                <Link to="/saved" onClick={() => setMobileOpen(false)}>
                  Saved ({savedCount})
                </Link>
                <Link to="/methodology" onClick={() => setMobileOpen(false)}>
                  Methodology
                </Link>
                <Link to="/about" onClick={() => setMobileOpen(false)}>
                  About
                </Link>
                <Link to="/admin" onClick={() => setMobileOpen(false)}>
                  Admin
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
