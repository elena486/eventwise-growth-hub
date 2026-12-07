import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { formatDistanceToNow } from 'date-fns';
import { ClipboardList, ExternalLink, RefreshCw } from 'lucide-react';
import ChecklistView from '@/components/onboarding/ChecklistView';
import { ONBOARDING_PHASES, initTasks } from '@/lib/csData';
import { loadAttioOverview } from '@/lib/attioClients';
import AttioError from '@/components/cs/AttioError';

// Clients come live from Attio; checklist progress is stored in the hub (OnboardingRecord),
// keyed by the Attio company record id.

const IN_ONBOARDING = (c) =>
  (c.onboardingStage && c.onboardingStage !== 'Onboarded') ||
  c.csStage === 'In trial' || c.csStage === 'Onboarding' || c.stage === 'Onboarding';

function parseTasks(rec) {
  try { return JSON.parse(rec?.tasks || '[]'); } catch { return []; }
}

function pct(tasks) {
  if (!tasks.length) return 0;
  return Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100);
}

function PhaseDots({ tasks }) {
  return (
    <div className="flex items-center gap-1.5">
      {ONBOARDING_PHASES.map(({ phase }) => {
        const pt = tasks.filter(t => t.phase === phase);
        const done = pt.filter(t => t.completed).length;
        const cls = pt.length === 0 || done === 0 ? 'bg-gray-300' : done === pt.length ? 'bg-emerald-500' : 'bg-amber-400';
        return <span key={phase} className={`w-2.5 h-2.5 rounded-full ${cls}`} title={`Phase ${phase}`} />;
      })}
    </div>
  );
}

export default function CsOnboarding() {
  const [clients, setClients] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState(null);

  const load = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const [data, recs] = await Promise.all([
        loadAttioOverview({ force }),
        base44.entities.OnboardingRecord.list('-updated_date', 500),
      ]);
      setClients((data?.clients || []).filter(c => c.isClient));
      setRecords(recs);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const recordFor = (c) => records.find(r => r.clientId === c.id);

  const openChecklist = async (c) => {
    let rec = recordFor(c);
    if (!rec) {
      rec = await base44.entities.OnboardingRecord.create({
        clientId: c.id,
        clientName: c.name,
        tasks: JSON.stringify(initTasks().map((t, i) => ({ ...t, id: `t-${i}` }))),
        transcripts: '[]',
        phaseNotes: '{}',
        lastUpdated: new Date().toISOString(),
      });
      setRecords(prev => [rec, ...prev]);
    }
    setOpen({ client: c, record: rec });
  };

  const handleSave = async (tasks, transcripts, phaseNotes) => {
    const updated = await base44.entities.OnboardingRecord.update(open.record.id, {
      clientName: open.client.name,
      tasks: JSON.stringify(tasks),
      transcripts: JSON.stringify(transcripts || []),
      phaseNotes: JSON.stringify(phaseNotes || {}),
      lastUpdated: new Date().toISOString(),
    });
    setRecords(prev => prev.map(r => (r.id === updated.id ? updated : r)));
    setOpen(null);
  };

  const visible = clients
    .filter(c => showAll || IN_ONBOARDING(c) || recordFor(c))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="flex-1 bg-[#F7F7F8] dark:bg-[#0F0F1A] overflow-y-auto font-dm">
      <div className="max-w-[1100px] mx-auto px-6 py-8">
        <div className="flex items-start justify-between mb-6 gap-4">
          <div>
            <h1 className="text-xl font-bold text-[#242450] dark:text-white">Onboarding</h1>
            <p className="text-sm text-[#6B7280] mt-0.5">
              Step-by-step checklist per client. Clients and their onboarding stage come live from Attio.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <label className="flex items-center gap-2 text-xs text-[#374151]">
              <input type="checkbox" checked={showAll} onChange={e => setShowAll(e.target.checked)} className="accent-[#8403C5]" />
              Show all clients
            </label>
            <button onClick={() => load(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#6B7280] bg-white border border-[#E5E7EB] rounded-lg hover:border-[#D1D5DB]">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
        </div>

        {error ? <AttioError error={error} onRetry={() => load(true)} /> : loading ? (
          <div className="flex items-center justify-center h-48"><div className="w-6 h-6 border-2 border-[#8403C5]/20 border-t-[#8403C5] rounded-full animate-spin" /></div>
        ) : (
          <div className="bg-white dark:bg-[#1E1E2E] rounded-xl overflow-hidden border border-[#EEEEF2] dark:border-[#2E2E4E]">
            <table className="w-full text-sm">
              <thead className="border-b border-[#EBEBEB]">
                <tr>
                  {['Client', 'Attio onboarding stage', 'Checklist', 'Phases', 'Last updated', 'Owner', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-[0.08em]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map(c => {
                  const rec = recordFor(c);
                  const tasks = parseTasks(rec);
                  const p = pct(tasks);
                  return (
                    <tr key={c.id} className="border-b border-[#F2F2F4] last:border-0 hover:bg-[#F9FAFB] cursor-pointer" onClick={() => openChecklist(c)}>
                      <td className="px-4 py-3 font-semibold text-[#111827] dark:text-[#E8E8F0]">{c.name}</td>
                      <td className="px-4 py-3 text-[#374151]">{c.onboardingStage || '—'}</td>
                      <td className="px-4 py-3 min-w-[140px]">
                        {rec ? (
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-[#F2F2F4] rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${p}%` }} />
                            </div>
                            <span className="text-xs font-semibold text-[#242450] w-8 text-right">{p}%</span>
                          </div>
                        ) : <span className="text-xs text-[#9CA3AF]">Not started</span>}
                      </td>
                      <td className="px-4 py-3"><PhaseDots tasks={tasks} /></td>
                      <td className="px-4 py-3 text-xs text-[#6B7280]">
                        {rec?.lastUpdated ? formatDistanceToNow(new Date(rec.lastUpdated), { addSuffix: true }) : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#374151]">{c.csmName || c.ownerName || '—'}</td>
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center gap-2 justify-end">
                          <button onClick={() => openChecklist(c)} className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 text-[#8403C5] border border-[#8403C5]/30 rounded-lg hover:bg-[#FAF5FF]">
                            <ClipboardList className="w-3 h-3" /> {rec ? 'Checklist' : 'Start'}
                          </button>
                          {c.attioUrl && (
                            <a href={c.attioUrl} target="_blank" rel="noreferrer" title="Open in Attio" className="p-1.5 text-[#9CA3AF] hover:text-[#8403C5]">
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-[#6B7280]">
                    No clients are onboarding right now. Tick "Show all clients" to start a checklist for anyone.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <ChecklistView
          record={open.record}
          client={open.client}
          onSave={handleSave}
          onGoLive={null}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
