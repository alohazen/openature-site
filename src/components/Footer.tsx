import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PILLARS, REGIONS } from '../data/ecosystemData';
import { PillarIcon } from './PillarIcon';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setMessage('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, interest: 'public_digest' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setMessage(data.error || 'Please enter a valid email address.');
        return;
      }
      setStatus('success');
      setMessage(data.message || 'Subscribed to Openature dispatches.');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Could not save subscription right now.');
    }
  };

  return (
    <footer className="bg-[#0E0E0E] text-[#FFFFFF] border-t border-white/10 overflow-x-clip">
      <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_0.9fr_0.9fr_1fr] pb-14 border-b border-white/15">
          {/* Brand & Newsletter Column */}
          <div className="space-y-5">
            <Link
              to="/"
              className="inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7F0B1]"
              aria-label="Openature home"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center bg-[#B7F0B1] text-[#111111] font-mono text-sm font-bold tracking-tight"
              >
                ON
              </span>
              <div>
                <span className="block font-mono text-sm font-semibold tracking-[0.2em] uppercase text-white">
                  OPENATURE
                </span>
                <span className="block font-mono text-[0.68rem] uppercase tracking-[0.08em] text-white/55">
                  Discovery &amp; Sustainability Intelligence
                </span>
              </div>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-white/75">
              Discover a better way to live and do business. Source-linked profiles, practical
              knowledge, and regional intelligence for the sustainable economy.
            </p>

            {/* Working Newsletter Form */}
            <form onSubmit={handleSubscribe} className="max-w-sm space-y-2 pt-1">
              <label
                htmlFor="footer-newsletter-email"
                className="block font-mono text-[0.66rem] uppercase tracking-[0.12em] text-[#B7F0B1]"
              >
                Regional Research &amp; Field Dispatch
              </label>
              <div className="flex border border-white/30 bg-[#161616]">
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@organization.org"
                  className="flex-1 bg-transparent px-3 py-2.5 text-xs text-white placeholder:text-white/45 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="bg-[#B7F0B1] hover:bg-white text-[#111111] px-4 py-2.5 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.08em] cursor-pointer transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {status === 'submitting' ? 'Saving...' : 'Subscribe'}
                </button>
              </div>
              {message && (
                <p
                  className={`text-xs ${
                    status === 'error' ? 'text-[#F6D884]' : 'text-[#B7F0B1]'
                  }`}
                >
                  {message}
                </p>
              )}
            </form>
          </div>

          {/* Six Ecosystem Pillars */}
          <div>
            <h3 className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#B7F0B1] mb-4">
              Discover Pillars
            </h3>
            <nav aria-label="Footer pillar navigation" className="flex flex-col gap-2 font-mono text-xs uppercase tracking-[0.08em]">
              {PILLARS.map((p) => (
                <Link
                  key={p.slug}
                  to={`/${p.slug}`}
                  className="inline-flex items-center justify-between border-b border-white/10 pb-2 text-white/80 hover:text-[#B7F0B1] hover:border-[#B7F0B1]/40 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <PillarIcon pillar={p.slug} className="w-3.5 h-3.5 text-[#B7F0B1]/85" />
                    <span>{p.label}</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-55" aria-hidden="true" />
                </Link>
              ))}
              <Link
                to="/topics"
                className="inline-flex items-center justify-between border-b border-white/10 pb-2 text-white/80 hover:text-[#B7F0B1] hover:border-[#B7F0B1]/40 transition-colors"
              >
                <span>Topics (10 Domains)</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-55" aria-hidden="true" />
              </Link>
            </nav>
          </div>

          {/* Editorial, Methodology & For Business */}
          <div>
            <h3 className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#9AB2FF] mb-4">
              Editorial &amp; Business
            </h3>
            <nav aria-label="Footer editorial navigation" className="flex flex-col gap-2 font-mono text-xs uppercase tracking-[0.08em]">
              {[
                { label: 'Manifesto', to: '/manifesto' },
                { label: 'Journal', to: '/journal' },
                { label: 'For Business', to: '/for-business' },
                { label: 'Request Research', to: '/for-business/research' },
                { label: 'Methodology & Sources', to: '/methodology' },
                { label: 'About Openature', to: '/about' },
                { label: 'Submit / Correction', to: '/submit' },
                { label: 'Block System & Pricing', to: '/system' },
                { label: 'Editorial Review Queue', to: '/admin' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="inline-flex items-center justify-between border-b border-white/10 pb-2 text-white/80 hover:text-[#9AB2FF] hover:border-[#9AB2FF]/40 transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-55" aria-hidden="true" />
                </Link>
              ))}
            </nav>
          </div>

          {/* Regional Coverage */}
          <div>
            <h3 className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#F6D884] mb-4">
              Regional Coverage
            </h3>
            <div className="grid grid-cols-1 border-t border-l border-white/15">
              {REGIONS.map((region, idx) => (
                <Link
                  key={region.slug}
                  to={`/regions/${region.slug}`}
                  className="group flex items-center justify-between border-r border-b border-white/15 px-3.5 py-2.5 hover:bg-white hover:text-[#111111] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[0.65rem] text-white/45 group-hover:text-[#111111]/60 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] truncate">
                      {region.name}
                    </span>
                  </div>
                  <span className="font-mono text-[0.62rem] uppercase text-white/55 group-hover:text-[#111111]/70 whitespace-nowrap">
                    {region.coverageStatus === 'launch_focus'
                      ? 'Launch Focus'
                      : region.coverageStatus === 'active_research'
                      ? 'Active'
                      : 'Early'}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Source & Commercial Disclosure + Colophon */}
        <div className="pt-7 space-y-4">
          <p className="text-xs leading-relaxed text-white/55 max-w-4xl">
            Editorial disclosure: Inclusion in Openature does not certify sustainability or imply
            endorsement. Public search and editorial rankings are never pay-to-rank. Any future
            commercial or affiliate relationship will be disclosed clearly at the record level.
          </p>
          <div className="flex flex-col gap-3 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-white/55 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link to="/contact" className="text-white hover:text-[#B7F0B1] underline underline-offset-4">
                Contact
              </Link>
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms
              </Link>
              <Link to="/credits" className="hover:text-white transition-colors">
                Credits
              </Link>
              <Link to="/submit" className="hover:text-white transition-colors">
                Report a Correction
              </Link>
            </div>
            <div>© 2026 Openature · Stay curious. Stay connected. Live with care.</div>
          </div>
        </div>
      </div>
    </footer>
  );
};
