import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Download, Archive as ArchiveIcon } from 'lucide-react';
import { todayStr } from '@/lib/csvExport';

// Data from tabs retired in the December 2026 restructure.
// The records are kept in the hub; this page lets admins download any table as CSV.
const RETIRED = [
  { entity: 'Lead', label: 'Pipeline leads', note: 'Replaced by Attio deals' },
  { entity: 'Deal', label: 'Deals', note: 'Replaced by Attio deals' },
  { entity: 'Client', label: 'Clients (old hub records)', note: 'Replaced by Attio Client Tracker' },
  { entity: 'ClientUser', label: 'Client platform users', note: 'Replaced by Attio people + PostHog sync' },
  { entity: 'HealthScore', label: 'Health scores', note: 'Health now kept in Attio' },
  { entity: 'DemoFormResponse', label: 'Demo form responses', note: 'Website forms now feed Attio' },
  { entity: 'MQLRecord', label: 'MQL tracker', note: 'Replaced by Attio Marketing list' },
  { entity: 'ContentItem', label: 'Content calendar', note: 'Replaced by Buffer' },
  { entity: 'MarketingReport', label: 'Marketing reports', note: 'Replaced by weekly website report' },
  { entity: 'MarketingDailyChecklistLog', label: 'LinkedIn daily checklist', note: '' },
  { entity: 'ApolloOutreachCampaign', label: 'Outreach campaigns', note: 'Apollo' },
  { entity: 'OutreachWeeklySnapshot', label: 'Outreach weekly snapshots', note: 'Apollo' },
  { entity: 'OutreachSubjectLine', label: 'Outreach subject lines', note: 'Apollo' },
  { entity: 'ApolloWeeklyUpload', label: 'Apollo weekly uploads', note: 'Apollo' },
  { entity: 'SuggestedTask', label: 'Suggested tasks', note: '' },
  { entity: 'SprintSubmission', label: 'Sprint submissions', note: 'Replaced by weekly standup' },
  { entity: 'SprintNote', label: 'Sprint notes', note: 'Replaced by weekly standup' },
  { entity: 'OneOnOneMeetingNote', label: '1:1 notes', note: '' },
  { entity: 'PendingTaskFromNote', label: 'Tasks from 1:1 notes', note: '' },
  { entity: 'WeeklyAvailability', label: 'Weekly availability', note: 'Was for fractional team members' },
];

function toCsv(rows) {
  const keys = Array.from(rows.reduce((set, r) => { Object.keys(r).forEach(k => set.add(k)); return set; }, new Set()));
  const esc = (v) => {
    if (v == null) return '""';
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = keys.map(k => `"${k}"`).join(',');
  const body = rows.map(r => keys.map(k => esc(r[k])).join(',')).join('\n');
  return '﻿' + header + '\n' + body;
}

function download(name, csv) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Archive() {
  const [counts, setCounts] = useState({});
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    RETIRED.forEach(async (r) => {
      try {
        const n = await base44.entities[r.entity].count();
        setCounts(c => ({ ...c, [r.entity]: n }));
      } catch {
        setCounts(c => ({ ...c, [r.entity]: '—' }));
      }
    });
  }, []);

  const exportOne = async (r) => {
    setBusy(r.entity);
    try {
      const rows = await base44.entities[r.entity].list('-created_date', 5000);
      if (!rows.length) return;
      download(`${r.entity}-${todayStr()}.csv`, toCsv(rows));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex-1 bg-[#F7F7F8] dark:bg-[#0F0F1A] overflow-y-auto font-dm">
      <div className="max-w-[900px] mx-auto px-6 py-8">
        <div className="flex items-center gap-2 mb-1">
          <ArchiveIcon className="w-5 h-5 text-[#8403C5]" />
          <h1 className="text-xl font-bold text-[#242450] dark:text-white">Archive</h1>
        </div>
        <p className="text-sm text-[#6B7280] mb-6">
          Data from tabs retired in December 2026. Nothing has been deleted: download any table as a CSV.
        </p>
        <div className="bg-white dark:bg-[#1E1E2E] rounded-xl border border-[#EEEEF2] dark:border-[#2E2E4E] divide-y divide-[#F2F2F4] dark:divide-[#2E2E4E]">
          {RETIRED.map(r => (
            <div key={r.entity} className="flex items-center gap-4 px-5 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#111827] dark:text-[#E8E8F0]">{r.label}</p>
                {r.note && <p className="text-xs text-[#9CA3AF]">{r.note}</p>}
              </div>
              <span className="text-xs text-[#6B7280] w-20 text-right">{counts[r.entity] ?? '…'} records</span>
              <button
                onClick={() => exportOne(r)}
                disabled={busy === r.entity || !counts[r.entity]}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#8403C5] border border-[#8403C5]/30 rounded-lg hover:bg-[#FAF5FF] disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" /> {busy === r.entity ? 'Exporting…' : 'CSV'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
