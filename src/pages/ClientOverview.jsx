import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { differenceInDays, format, formatDistanceToNowStrict, parseISO } from 'date-fns';
import { ExternalLink, RefreshCw, Search, ChevronDown, ChevronRight } from 'lucide-react';
import { loadAttioOverview } from '@/lib/attioClients';
import AttioError from '@/components/cs/AttioError';

// Read-only, live view of Attio. Nothing here is stored in the hub:
// each visit (or Refresh) asks Attio for the current data. Edit clients in Attio.

const STAGE_STYLES = {
  Prospect: 'bg-[#F3F4F6] text-[#6B7280]',
  Onboarding: 'bg-[#DBEAFE] text-[#1D4ED8]',
  Live: 'bg-[#DCFCE7] text-[#15803D]',
  'Renewal due': 'bg-[#FEF9C3] text-[#A16207]',
  Renewed: 'bg-[#E8F7F2] text-[#1D9E75]',
  Paused: 'bg-[#F3F4F6] text-[#6B7280]',
  Lost: 'bg-[#FEE2E2] text-[#B91C1C]',
};
const HEALTH_DOT = { Excellent: 'bg-emerald-500', Good: 'bg-emerald-400', Fair: 'bg-amber-400', Risk: 'bg-red-500' };
const NO_CONTACT_DAYS = 60;
const RENEWAL_WINDOW = 90;

const daysTo = (d) => (d ? differenceInDays(parseISO(d), new Date()) : null);
const daysSince = (d) => (d ? differenceInDays(new Date(), parseISO(d)) : null);

function RenewalCell({ date }) {
  if (!date) return <span className="text-[#9CA3AF]">—</span>;
  const d = daysTo(date);
  const tone = d < 0 ? 'text-[#B91C1C]' : d <= 30 ? 'text-[#A16207]' : d <= RENEWAL_WINDOW ? 'text-[#374151]' : 'text-[#9CA3AF]';
  const label = d < 0 ? `${Math.abs(d)}d ago` : d === 0 ? 'today' : `in ${d}d`;
  return (
    <div>
      <p className="text-[#111827] dark:text-[#E8E8F0]">{format(parseISO(date), 'd MMM yyyy')}</p>
      <p className={`text-[11px] font-semibold ${tone}`}>{label}</p>
    </div>
  );
}

function ContactCell({ date }) {
  if (!date) return <span className="text-[11px] font-semibold text-[#B91C1C]">No contact logged</span>;
  const d = daysSince(date);
  return (
    <span className={`text-xs ${d > NO_CONTACT_DAYS ? 'font-semibold text-[#B91C1C]' : 'text-[#374151]'}`}>
      {formatDistanceToNowStrict(parseISO(date), { addSuffix: true })}
    </span>
  );
}

export default function ClientOverview({ onNavigate }) {
  const [data, setData] = useState(null);
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('clients');
  const [owner, setOwner] = useState('');
  const [q, setQ] = useState('');
  const [expanded, setExpanded] = useState(null);

  const load = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const [d, b] = await Promise.all([
        loadAttioOverview({ force }),
        base44.entities.Bug.filter({ status: { $in: ['Open', 'In Progress', 'Waiting on Client', 'Awaiting Client'] } }, '-created_date', 500).catch(() => []),
      ]);
      setData(d);
      setBugs(b);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const all = data?.clients || [];
  const clients = all.filter(c => c.isClient);
  const issuesFor = (c) => bugs.filter(b => b.clientId === c.id || (b.clientName && b.clientName === c.name)).length;

  const isRenewalSoon = (c) => { const d = daysTo(c.renewalDate); return d !== null && d <= RENEWAL_WINDOW && c.stage !== 'Renewed'; };
  const isQuiet = (c) => { const d = daysSince(c.lastContact); return d === null || d > NO_CONTACT_DAYS; };
  const isAtRisk = (c) => c.health === 'Risk' || c.health === 'Fair';
  const isOnboarding = (c) => (c.onboardingStage && c.onboardingStage !== 'Onboarded') || c.stage === 'Onboarding' || c.csStage === 'In trial';

  const owners = useMemo(() => Array.from(new Set(all.map(c => c.ownerName).filter(Boolean))).sort(), [all]);

  const FILTERS = [
    { id: 'clients', label: 'All clients', test: (c) => c.isClient, count: clients.length },
    { id: 'renewals', label: `Renewals in ${RENEWAL_WINDOW} days`, test: (c) => c.isClient && isRenewalSoon(c), count: clients.filter(isRenewalSoon).length },
    { id: 'quiet', label: `No contact in ${NO_CONTACT_DAYS}+ days`, test: (c) => c.isClient && isQuiet(c), count: clients.filter(isQuiet).length },
    { id: 'risk', label: 'Health fair or at risk', test: (c) => c.isClient && isAtRisk(c), count: clients.filter(isAtRisk).length },
    { id: 'onboarding', label: 'Onboarding or trial', test: (c) => c.isClient && isOnboarding(c), count: clients.filter(isOnboarding).length },
    { id: 'pilots', label: 'Prospects and pilots', test: (c) => !c.isClient, count: all.filter(c => !c.isClient).length },
  ];
  const active = FILTERS.find(f => f.id === filter) || FILTERS[0];

  const rows = all
    .filter(active.test)
    .filter(c => !owner || c.ownerName === owner)
    .filter(c => !q || c.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => {
      if (filter === 'quiet') return (daysSince(b.lastContact) ?? 9999) - (daysSince(a.lastContact) ?? 9999);
      const ra = a.renewalDate ? parseISO(a.renewalDate).getTime() : Infinity;
      const rb = b.renewalDate ? parseISO(b.renewalDate).getTime() : Infinity;
      return ra - rb || a.name.localeCompare(b.name);
    });

  return (
    <div className="flex-1 bg-[#F7F7F8] dark:bg-[#0F0F1A] overflow-y-auto font-dm">
      <div className="max-w-[1250px] mx-auto px-6 py-8">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-bold text-[#242450] dark:text-white">Client overview</h1>
            <p className="text-sm text-[#6B7280] mt-0.5">
              Live from Attio{data?.fetchedAt ? `, loaded ${format(new Date(data.fetchedAt), 'HH:mm')}` : ''}. Read only: make changes in Attio and they show here on refresh.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {data?.trackerUrl && (
              <a href={data.trackerUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#8403C5] bg-white border border-[#8403C5]/30 rounded-lg hover:bg-[#FAF5FF]">
                Open in Attio <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button onClick={() => load(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#6B7280] bg-white border border-[#E5E7EB] rounded-lg hover:border-[#D1D5DB]">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
        </div>

        {error ? <AttioError error={error} onRetry={() => load(true)} /> : loading && !data ? (
          <div className="flex items-center justify-center h-48"><div className="w-6 h-6 border-2 border-[#8403C5]/20 border-t-[#8403C5] rounded-full animate-spin" /></div>
        ) : (
          <>
            {data?.warnings?.length > 0 && (
              <div className="mb-4 px-4 py-2.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#A16207]">
                Some details could not be read from Attio: {data.warnings.join(' · ')}
              </div>
            )}
            {/* Summary tiles double as filters */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
              {FILTERS.slice(0, 5).map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`text-left bg-white dark:bg-[#1E1E2E] rounded-xl p-4 border transition-all ${filter === f.id ? 'border-[#8403C5] ring-2 ring-[#8403C5]/15' : 'border-[#EEEEF2] dark:border-[#2E2E4E] hover:border-[#D8C4EE]'}`}
                >
                  <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-[0.06em] leading-tight">{f.label}</p>
                  <p className="text-2xl font-bold text-[#242450] dark:text-white mt-1">{f.count}</p>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search clients" className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8403C5]/30 w-52" />
              </div>
              <select value={owner} onChange={e => setOwner(e.target.value)} className="px-3 py-1.5 text-xs bg-white border border-[#E5E7EB] rounded-lg">
                <option value="">All owners</option>
                {owners.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <button
                onClick={() => setFilter(filter === 'pilots' ? 'clients' : 'pilots')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${filter === 'pilots' ? 'bg-[#242450] text-white border-[#242450]' : 'bg-white text-[#374151] border-[#E5E7EB]'}`}
              >
                Prospects and pilots ({FILTERS[5].count})
              </button>
              <span className="text-xs text-[#9CA3AF] ml-auto">{rows.length} shown</span>
            </div>

            <div className="bg-white dark:bg-[#1E1E2E] rounded-xl overflow-x-auto border border-[#EEEEF2] dark:border-[#2E2E4E]">
              <table className="w-full text-sm min-w-[980px]">
                <thead className="border-b border-[#EBEBEB]">
                  <tr>
                    {['', 'Client', 'Stage', 'Owner', 'Renewal', 'Last contact', 'Health', 'Next step', 'Open issues'].map(h => (
                      <th key={h} className="px-3 py-3 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-[0.08em]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(c => {
                    const isOpen = expanded === c.id;
                    const issues = issuesFor(c);
                    return (
                      <React.Fragment key={c.id}>
                        <tr className="border-b border-[#F2F2F4] last:border-0 hover:bg-[#F9FAFB] dark:hover:bg-[#2D3748] cursor-pointer align-top" onClick={() => setExpanded(isOpen ? null : c.id)}>
                          <td className="pl-3 pr-0 py-3 text-[#9CA3AF] w-6">{isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-[#111827] dark:text-[#E8E8F0]">{c.name}</span>
                              {c.attioUrl && (
                                <a href={c.attioUrl} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} title="Open in Attio" className="text-[#9CA3AF] hover:text-[#8403C5]">
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                            {c.onboardingStage && c.onboardingStage !== 'Onboarded' && (
                              <p className="text-[11px] text-[#1D4ED8] mt-0.5">Onboarding: {c.onboardingStage}</p>
                            )}
                          </td>
                          <td className="px-3 py-3">
                            {c.stage ? <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap ${STAGE_STYLES[c.stage] || 'bg-[#F3F4F6] text-[#6B7280]'}`}>{c.stage}</span> : <span className="text-[#9CA3AF]">—</span>}
                          </td>
                          <td className="px-3 py-3 text-xs text-[#374151] dark:text-[#C4C6D4] whitespace-nowrap">{c.ownerName || '—'}</td>
                          <td className="px-3 py-3 text-xs whitespace-nowrap"><RenewalCell date={c.renewalDate} /></td>
                          <td className="px-3 py-3 whitespace-nowrap"><ContactCell date={c.lastContact} /></td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {c.health ? (
                              <span className="flex items-center gap-1.5 text-xs text-[#374151]"><span className={`w-2.5 h-2.5 rounded-full ${HEALTH_DOT[c.health] || 'bg-gray-300'}`} />{c.health}</span>
                            ) : <span className="text-xs text-[#9CA3AF]">Not set</span>}
                          </td>
                          <td className="px-3 py-3 text-xs text-[#374151] dark:text-[#C4C6D4] max-w-[300px]">
                            <p className={isOpen ? '' : 'line-clamp-2'}>{c.nextStep || <span className="text-[#9CA3AF]">—</span>}</p>
                          </td>
                          <td className="px-3 py-3 text-xs" onClick={e => e.stopPropagation()}>
                            {issues > 0 ? (
                              <button onClick={() => onNavigate?.('bugs')} className="font-semibold text-[#B91C1C] hover:underline">{issues} open</button>
                            ) : <span className="text-[#9CA3AF]">0</span>}
                          </td>
                        </tr>
                        {isOpen && (
                          <tr className="bg-[#FAFAFC] dark:bg-[#1A1A2A] border-b border-[#F2F2F4]">
                            <td />
                            <td colSpan={8} className="px-3 py-3">
                              <div className="grid md:grid-cols-2 gap-4 text-xs">
                                <div>
                                  <p className="font-semibold text-[#6B7280] uppercase tracking-[0.06em] text-[10px] mb-1">Last email</p>
                                  <p className="text-[#374151] dark:text-[#C4C6D4] leading-relaxed">{c.lastEmailSummary || 'No email summary yet.'}</p>
                                </div>
                                <div className="space-y-1 text-[#374151] dark:text-[#C4C6D4]">
                                  <p><span className="text-[#9CA3AF]">Customer success stage:</span> {c.csStage || '—'}</p>
                                  <p><span className="text-[#9CA3AF]">CSM:</span> {c.csmName || '—'}</p>
                                  {c.csNotes && <p><span className="text-[#9CA3AF]">Notes:</span> {c.csNotes}</p>}
                                  {c.attioUrl && <a href={c.attioUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#8403C5] font-medium hover:underline">Edit in Attio <ExternalLink className="w-3 h-3" /></a>}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                  {rows.length === 0 && (
                    <tr><td colSpan={9} className="px-4 py-12 text-center text-sm text-[#6B7280]">Nothing matches this view.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
