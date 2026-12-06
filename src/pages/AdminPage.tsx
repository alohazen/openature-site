import React, { useCallback, useEffect, useState } from 'react';
import { Lock, LogOut, ExternalLink } from 'lucide-react';
import { WORKBOOK_STAGING_SUMMARY, WORKBOOK_TOTAL_ENTRIES } from '../data/openatureData';

interface AdminSubmission {
  id: string;
  kind: string;
  name: string;
  city: string;
  country: string;
  category: string;
  description: string;
  sourceUrl: string;
  contactOrJoinUrl: string;
  proposedDate: string;
  timezone: string;
  accessNotes: string;
  submitterName: string;
  submitterEmail: string;
  status: 'in_review' | 'approved' | 'rejected' | 'archived';
  reviewerNotes: string;
  submittedAt: string;
  reviewedAt: string | null;
}

interface AdminCorrection {
  id: string;
  entityType: string;
  entitySlug: string;
  entityTitle: string;
  message: string;
  sourceUrl: string;
  reporterEmail: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

interface AdminResearchRequest {
  id: string;
  workEmail: string;
  organization: string;
  region: string;
  objective: string;
  desiredOutput: string;
  timeframe: string;
  budgetRange: string;
  status: 'new' | 'scoping' | 'in_progress' | 'delivered' | 'archived';
  createdAt: string;
}

interface AdminNewsletterSignup {
  id: string;
  email: string;
  interest: 'public_digest' | 'b2b_research' | 'intelligence_waitlist' | 'data_api_waitlist';
  createdAt: string;
}

type AdminTab = 'submissions' | 'research' | 'corrections' | 'signups';

export const AdminPage: React.FC = () => {
  // Read the stored token after mount so the pre-rendered HTML and first client render match.
  const [token, setToken] = useState<string>('');
  useEffect(() => {
    const stored = sessionStorage.getItem('openature_editor_token');
    if (stored) setToken(stored);
  }, []);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('submissions');

  const [submissions, setSubmissions] = useState<AdminSubmission[]>([]);
  const [corrections, setCorrections] = useState<AdminCorrection[]>([]);
  const [researchRequests, setResearchRequests] = useState<AdminResearchRequest[]>([]);
  const [newsletterSignups, setNewsletterSignups] = useState<AdminNewsletterSignup[]>([]);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const fetchQueue = useCallback(async (authToken: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/submissions', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        sessionStorage.removeItem('openature_editor_token');
        setToken('');
        return;
      }
      const data = await res.json();
      setSubmissions(data.submissions || []);
      setCorrections(data.corrections || []);
      setResearchRequests(data.researchRequests || []);
      setNewsletterSignups(data.newsletterSignups || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchQueue(token);
    }
  }, [token, fetchQueue]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      sessionStorage.setItem('openature_editor_token', data.token);
      setToken(data.token);
      setPasscode('');
    } catch {
      setAuthError('Unable to reach authentication server.');
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    sessionStorage.removeItem('openature_editor_token');
    setToken('');
    setSubmissions([]);
    setCorrections([]);
    setResearchRequests([]);
    setNewsletterSignups([]);
  };

  const updateSubmission = async (id: string, status: AdminSubmission['status']) => {
    const res = await fetch(`/api/admin/submissions/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status,
        reviewerNotes: noteDrafts[id] ?? submissions.find((s) => s.id === id)?.reviewerNotes ?? '',
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSubmissions((prev) => prev.map((item) => (item.id === id ? data.submission : item)));
    }
  };

  const updateResearchRequest = async (id: string, status: AdminResearchRequest['status']) => {
    const res = await fetch(`/api/admin/research-requests/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setResearchRequests((prev) =>
        prev.map((item) => (item.id === id ? data.researchRequest : item))
      );
    }
  };

  const resolveCorrection = async (id: string, status: 'open' | 'resolved') => {
    const res = await fetch(`/api/admin/corrections/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setCorrections((prev) => prev.map((c) => (c.id === id ? data.correction : c)));
    }
  };

  return (
    <div className="bg-[#F6F6F3] text-[#111111] pt-24 md:pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#111111] pb-8">
          <div>
            <span className="inline-block bg-[#111111] text-[#B7F0B1] px-2.5 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
              Protected editorial &amp; research console
            </span>
            <h1 className="mt-4 font-editorial text-4xl sm:text-5xl leading-[1.04]">
              Editorial Review Queue
            </h1>
          </div>

          {token && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 border border-[#111111] bg-[#FFFFFF] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#111111] hover:text-white cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          )}
        </header>

        {!token ? (
          <section className="mt-12 max-w-md border border-[#111111] bg-[#FFFFFF] p-8">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#5A5A55]">
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Authorization required</span>
            </div>
            <h2 className="mt-3 font-editorial text-3xl text-[#111111]">Editor sign-in</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#5A5A55]">
              Public submissions, B2B research inquiries, and private contributor emails are
              inaccessible without editorial authorization. Local development demo passcode:{' '}
              <code className="font-mono text-[#111111] bg-[#ECECE7] px-1.5 py-0.5">
                openature-editor
              </code>
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#5A5A55] mb-1.5"
                >
                  Editorial passcode
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter editorial passcode"
                  className="w-full h-11 px-3.5 border border-[#111111]/25 bg-[#FFFFFF] text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>

              {authError && <p className="text-xs text-[#B91C1C]">{authError}</p>}

              <button
                type="submit"
                className="w-full py-3 bg-[#111111] hover:bg-[#B7F0B1] text-white hover:text-[#111111] border border-[#111111] font-mono text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer transition-colors"
              >
                Unlock review queue
              </button>
            </form>
          </section>
        ) : (
          <div className="mt-8 space-y-10">
            {/* Queue Tabs */}
            <div
              role="tablist"
              aria-label="Editorial queue sections"
              className="flex flex-wrap gap-2 border-b border-[#111111] pb-5"
            >
              {(
                [
                  { id: 'submissions', label: `Submissions (${submissions.length})` },
                  { id: 'research', label: `B2B Research (${researchRequests.length})` },
                  { id: 'corrections', label: `Corrections (${corrections.length})` },
                  { id: 'signups', label: `Digest & Waitlists (${newsletterSignups.length})` },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#111111] text-[#B7F0B1] border-[#111111]'
                        : 'bg-[#FFFFFF] text-[#111111] border-[#111111]/25 hover:border-[#111111]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
              {loading && (
                <span className="ml-auto self-center font-mono text-xs text-[#5A5A55]">
                  Refreshing...
                </span>
              )}
            </div>

            {/* Public Submissions Tab */}
            {activeTab === 'submissions' && (
              <section className="space-y-5">
                {submissions.length === 0 ? (
                  <p className="text-sm text-[#5A5A55]">No submissions in queue.</p>
                ) : (
                  submissions.map((sub) => (
                    <article
                      key={sub.id}
                      className="border border-[#111111] bg-[#FFFFFF] p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="text-xs font-mono text-[#5A5A55]">
                            {sub.id} · {sub.kind} · {sub.city}, {sub.country} · Status:{' '}
                            <strong className="uppercase text-[#111111]">{sub.status}</strong>
                          </div>
                          <h2 className="mt-1 font-editorial text-2xl text-[#111111]">{sub.name}</h2>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              { st: 'approved', label: 'Approve' },
                              { st: 'in_review', label: 'In Review' },
                              { st: 'rejected', label: 'Reject' },
                              { st: 'archived', label: 'Archive' },
                            ] as const
                          ).map((btn) => (
                            <button
                              key={btn.st}
                              type="button"
                              onClick={() => updateSubmission(sub.id, btn.st)}
                              className={`px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                                sub.status === btn.st
                                  ? 'bg-[#111111] text-[#B7F0B1] border-[#111111]'
                                  : 'bg-[#F6F6F3] text-[#111111] border-[#111111]/25 hover:border-[#111111]'
                              }`}
                            >
                              {btn.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <p className="text-sm text-[#111111]/90 leading-relaxed">{sub.description}</p>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs text-[#5A5A55] bg-[#F6F6F3] p-4 border border-[#111111]/15">
                        <div>
                          <span className="font-semibold text-[#111111]">Source URL: </span>
                          <a
                            href={sub.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#111111] underline inline-flex items-center gap-1 break-all"
                          >
                            <span>{sub.sourceUrl}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>
                        <div>
                          <span className="font-semibold text-[#111111]">Private submitter: </span>
                          {sub.submitterName} ({sub.submitterEmail})
                        </div>
                        <div>
                          <span className="font-semibold text-[#111111]">Schedule / TZ: </span>
                          {sub.proposedDate || 'Not dated'} ({sub.timezone})
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={`notes-${sub.id}`}
                          className="block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#5A5A55] mb-1"
                        >
                          Internal reviewer notes
                        </label>
                        <input
                          id={`notes-${sub.id}`}
                          type="text"
                          value={noteDrafts[sub.id] ?? sub.reviewerNotes}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          placeholder="Add verification notes before approving or rejecting..."
                          className="w-full h-10 px-3 border border-[#111111]/25 bg-white text-xs focus:border-[#111111] focus:outline-none"
                        />
                      </div>
                    </article>
                  ))
                )}
              </section>
            )}

            {/* B2B Research Requests Tab */}
            {activeTab === 'research' && (
              <section className="space-y-5">
                {researchRequests.length === 0 ? (
                  <p className="text-sm text-[#5A5A55]">No B2B research inquiries received yet.</p>
                ) : (
                  researchRequests.map((req) => (
                    <article
                      key={req.id}
                      className="border border-[#111111] bg-[#FFFFFF] p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="font-mono text-xs text-[#5A5A55]">
                            {req.id} · {req.region} · Status:{' '}
                            <strong className="uppercase text-[#111111]">{req.status}</strong>
                          </div>
                          <h2 className="mt-1 font-editorial text-2xl text-[#111111]">
                            {req.organization}
                          </h2>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              { st: 'new', label: 'New' },
                              { st: 'scoping', label: 'Scoping' },
                              { st: 'in_progress', label: 'In Progress' },
                              { st: 'delivered', label: 'Delivered' },
                              { st: 'archived', label: 'Archive' },
                            ] as const
                          ).map((btn) => (
                            <button
                              key={btn.st}
                              type="button"
                              onClick={() => updateResearchRequest(req.id, btn.st)}
                              className={`px-3 py-2 font-mono text-xs uppercase tracking-[0.08em] border cursor-pointer transition-colors ${
                                req.status === btn.st
                                  ? 'bg-[#111111] text-[#B7F0B1] border-[#111111]'
                                  : 'bg-[#F6F6F3] text-[#111111] border-[#111111]/25 hover:border-[#111111]'
                              }`}
                            >
                              {btn.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <p className="text-sm text-[#111111]/90 leading-relaxed">{req.objective}</p>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs text-[#5A5A55] bg-[#F6F6F3] p-4 border border-[#111111]/15">
                        <div>
                          <span className="font-semibold text-[#111111] block">Work Email</span>
                          {req.workEmail}
                        </div>
                        <div>
                          <span className="font-semibold text-[#111111] block">Desired Output</span>
                          {req.desiredOutput}
                        </div>
                        <div>
                          <span className="font-semibold text-[#111111] block">Timeframe</span>
                          {req.timeframe}
                        </div>
                        <div>
                          <span className="font-semibold text-[#111111] block">Budget Range</span>
                          {req.budgetRange}
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </section>
            )}

            {/* Corrections Tab */}
            {activeTab === 'corrections' && (
              <section>
                {corrections.length === 0 ? (
                  <p className="text-sm text-[#5A5A55]">No open correction reports right now.</p>
                ) : (
                  <div className="space-y-4">
                    {corrections.map((c) => (
                      <div
                        key={c.id}
                        className="border border-[#111111] bg-[#FFFFFF] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="text-xs font-mono text-[#5A5A55]">
                            {c.entityType} · {c.entityTitle} · Status:{' '}
                            <strong className="uppercase text-[#111111]">{c.status}</strong>
                          </div>
                          <p className="mt-1 text-sm text-[#111111]">{c.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            resolveCorrection(c.id, c.status === 'resolved' ? 'open' : 'resolved')
                          }
                          className="px-4 py-2 border border-[#111111] font-mono text-xs uppercase tracking-[0.1em] cursor-pointer hover:bg-[#111111] hover:text-white shrink-0 transition-colors"
                        >
                          {c.status === 'resolved' ? 'Reopen' : 'Mark resolved'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Digest & Waitlists Tab */}
            {activeTab === 'signups' && (
              <section>
                {newsletterSignups.length === 0 ? (
                  <p className="text-sm text-[#5A5A55]">
                    No digest or waitlist signups captured in this session yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#111111]/15 border border-[#111111] bg-[#FFFFFF]">
                    {newsletterSignups.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="font-mono text-[#111111]">{item.email}</div>
                        <div className="flex items-center gap-3">
                          <span className="bg-[#ECECE7] px-2 py-0.5 font-mono uppercase tracking-[0.08em] text-[#111111]">
                            {item.interest}
                          </span>
                          <span className="font-mono text-[#5A5A55]">
                            {item.createdAt.slice(0, 10)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Staging Summary */}
            <section className="pt-4">
              <h2 className="font-editorial text-2xl border-b border-[#111111] pb-3 mb-4">
                Research Workbook Staging Ledger ({WORKBOOK_TOTAL_ENTRIES} rows)
              </h2>
              <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-5 border-t border-l border-[#111111] bg-[#FFFFFF]">
                {WORKBOOK_STAGING_SUMMARY.map((s) => (
                  <div key={s.sheet} className="border-r border-b border-[#111111] p-5">
                    <div className="font-mono text-2xl font-medium tabular-nums text-[#111111]">
                      {s.entries}
                    </div>
                    <div className="mt-1 font-editorial text-lg text-[#111111]">{s.sheet}</div>
                    <p className="mt-2 text-xs text-[#5A5A55]">{s.mappedRole}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
