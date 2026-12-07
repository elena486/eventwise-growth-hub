import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { format, isToday, differenceInDays, addDays, parseISO } from 'date-fns';
import { RefreshCw, Plus, Clock, Bug, Users, ArrowRight } from 'lucide-react';
import WhosOutWidget from '@/components/leave/WhosOutWidget';
import { PRIORITY_STYLES, getAllAssignees } from '@/components/requests/requestStyles';
import { loadAttioOverview } from '@/lib/attioClients';

// ── Helpers ────────────────────────────────────────────

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

const CHANGELOG_TYPE_STYLES = {
  'New Feature': 'bg-[#DCFCE7] text-[#15803D]',
  'Improvement': 'bg-[#DBEAFE] text-[#1D4ED8]',
  'Bug Fix': 'bg-[#FEF9C3] text-[#A16207]',
  'Coming Soon': 'bg-[#F3E8FF] text-[#7E22CE]',
};

const AVATAR_COLORS = ['bg-[#8403C5]', 'bg-[#1D4ED8]', 'bg-[#15803D]', 'bg-[#A16207]', 'bg-[#B91C1C]', 'bg-[#7E22CE]', 'bg-[#0284C7]'];

function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < (name || '').length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name) {
  return (name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function fmtMinutes(min) {
  const h = Math.floor(min / 60); const m = min % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

// ── Component ──────────────────────────────────────────

export default function HQDashboard({ user, onNavigate, onRefresh }) {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [renewals, setRenewals] = useState([]);
  const [attioError, setAttioError] = useState(false);
  const [minutesToday, setMinutesToday] = useState(0);
  const [entriesToday, setEntriesToday] = useState(0);
  const [openIssues, setOpenIssues] = useState(0);
  const [changelogs, setChangelogs] = useState([]);
  const [error, setError] = useState(null);

  const firstName = (user?.full_name || '').split(' ')[0] || '';

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const twoDaysFromNow = format(addDays(new Date(), 2), 'yyyy-MM-dd');

      const [requests, timeToday, bugs, changelogEntries] = await Promise.all([
        base44.entities.Request.filter({ archived: { $ne: true } }, '-created_date', 500),
        firstName ? base44.entities.TimeEntry.filter({ date: today, teamMember: firstName }, '-created_date', 200).catch(() => []) : Promise.resolve([]),
        base44.entities.Bug.filter({ status: { $in: ['Open', 'In Progress', 'Waiting on Client', 'Awaiting Client'] } }, '-created_date', 500).catch(() => []),
        base44.entities.ChangelogEntry.list('-created_date', 10),
      ]);

      // Tasks: mine first, due today, urgent, or in progress and due within 2 days
      const taskFiltered = requests.filter(r => {
        if (['Done', 'Cancelled'].includes(r.status)) return false;
        if (r.priority === 'Urgent') return true;
        if (r.deadline && r.deadline <= today) return true;
        if (r.status === 'In Progress' && r.deadline && r.deadline <= twoDaysFromNow) return true;
        return false;
      });
      const mine = (t) => (firstName && getAllAssignees(t).includes(firstName) ? 0 : 1);
      taskFiltered.sort((a, b) => mine(a) - mine(b) || (a.deadline || '9999').localeCompare(b.deadline || '9999'));
      setTasks(taskFiltered);

      const logged = timeToday.filter(e => e.timerStatus !== 'running' && e.timerStatus !== 'paused');
      setMinutesToday(logged.reduce((s, e) => s + (e.durationMinutes || 0), 0));
      setEntriesToday(logged.length);
      setOpenIssues(bugs.length);
      setChangelogs(changelogEntries.slice(0, 3));

      // Renewals in the next 90 days, live from Attio
      try {
        const data = await loadAttioOverview({ force });
        const soon = (data?.clients || []).filter(c => {
          if (!c.isClient || !c.renewalDate || c.stage === 'Renewed') return false;
          const d = differenceInDays(parseISO(c.renewalDate), new Date());
          return d <= 90;
        }).sort((a, b) => a.renewalDate.localeCompare(b.renewalDate));
        setRenewals(soon);
        setAttioError(false);
      } catch {
        setAttioError(true);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [firstName]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (onRefresh) {
      const handler = () => load(true);
      window.addEventListener('hq-refresh', handler);
      return () => window.removeEventListener('hq-refresh', handler);
    }
  }, [onRefresh, load]);

  const todayFormatted = format(new Date(), 'EEEE, d MMMM yyyy');

  const handleTaskClick = (task) => {
    sessionStorage.setItem('focus_request_id', task.id);
    onNavigate('team-board');
  };

  if (loading && !tasks.length) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#F7F7F8] dark:bg-[#0F0F1A]">
        <div className="w-8 h-8 border-3 border-[#8403C5]/20 border-t-[#8403C5] rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#F7F7F8] dark:bg-[#0F0F1A]">
        <div className="text-center">
          <p className="text-red-500 mb-2">Something went wrong</p>
          <button onClick={() => load(true)} className="px-4 py-2 text-sm bg-[#8403C5] text-white rounded-lg">Retry</button>
        </div>
      </div>
    );
  }

  const cardClass = 'bg-white dark:bg-[#1E1E2E] rounded-xl p-5 flex flex-col';
  const cardShadow = { boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)' };
  const linkClass = 'flex items-center gap-1 text-xs font-semibold text-[#8403C5] hover:text-[#6e02a3] mt-auto pt-4 transition-colors';
  const sectionTitleClass = 'text-[15px] font-bold text-[#242450] dark:text-white mb-4';

  return (
    <div className="flex-1 bg-[#F7F7F8] dark:bg-[#0F0F1A] overflow-y-auto font-dm">
      <div className="max-w-[1200px] mx-auto px-6 py-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#242450] dark:text-white">{getGreeting()}{firstName ? `, ${firstName}` : ''}</h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9090B0] mt-1">{todayFormatted}</p>
          </div>
          <button
            onClick={() => load(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#6B7280] hover:text-[#374151] dark:text-[#9090B0] dark:hover:text-white bg-white dark:bg-[#1E1E2E] rounded-lg border border-[#E5E7EB] dark:border-[#2E2E4E] hover:border-[#D1D5DB] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { tab: 'team-board', icon: Plus, label: 'To-dos' },
            { tab: 'time-log', icon: Clock, label: 'Log time' },
            { tab: 'bugs', icon: Bug, label: 'Log an issue' },
            { tab: 'cs-overview', icon: Users, label: 'Client overview' },
          ].map(qa => (
            <button
              key={qa.tab}
              onClick={() => onNavigate(qa.tab)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#8403C5] bg-white dark:bg-[#1E1E2E] border-2 border-[#8403C5]/20 hover:border-[#8403C5]/40 hover:bg-[#FAF5FF] dark:hover:bg-[#2A1A3E] rounded-xl transition-all"
              style={cardShadow}
            >
              <qa.icon className="w-4 h-4" /> {qa.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6">
          {/* LEFT */}
          <div className="space-y-6">
            <div className={cardClass} style={cardShadow}>
              <h2 className={sectionTitleClass}>To-dos due now</h2>
              {tasks.length === 0 ? (
                <p className="text-sm text-[#9CA3AF] py-4">Nothing due or urgent.</p>
              ) : (
                <div className="space-y-2">
                  {tasks.slice(0, 8).map(task => {
                    const overdue = task.deadline && task.deadline < format(new Date(), 'yyyy-MM-dd');
                    return (
                      <button key={task.id} onClick={() => handleTaskClick(task)} className="w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-lg hover:bg-[#F9FAFB] dark:hover:bg-[#2D3748] transition-colors">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${PRIORITY_STYLES[task.priority] || 'bg-[#F3F4F6] text-[#6B7280]'}`}>{task.priority || '—'}</span>
                        <span className="flex-1 text-sm font-medium text-[#111827] dark:text-[#E8E8F0] truncate">{task.title || <span className="italic text-[#9CA3AF]">Untitled</span>}</span>
                        <div className="flex items-center -space-x-1.5 shrink-0">
                          {getAllAssignees(task).slice(0, 3).map(name => (
                            <span key={name} className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2 border-white ${getAvatarColor(name)}`}>{getInitials(name)}</span>
                          ))}
                        </div>
                        {task.deadline && (
                          <span className={`text-[11px] shrink-0 ${overdue ? 'font-semibold text-[#B91C1C]' : 'text-[#9CA3AF]'}`}>{format(new Date(task.deadline), 'd MMM')}</span>
                        )}
                      </button>
                    );
                  })}
                  {tasks.length > 8 && <p className="text-xs text-[#9CA3AF] text-center pt-1">+{tasks.length - 8} more</p>}
                </div>
              )}
              <button onClick={() => onNavigate('team-board')} className={linkClass}>View all to-dos <ArrowRight className="w-3 h-3" /></button>
            </div>

            <div className={cardClass} style={cardShadow}>
              <h2 className={sectionTitleClass}>Renewals in the next 90 days</h2>
              {attioError ? (
                <p className="text-sm text-[#A16207] py-4">Could not reach Attio. Check the Client overview tab.</p>
              ) : renewals.length === 0 ? (
                <p className="text-sm text-[#15803D] dark:text-[#86EFAC] py-4">No renewals due in the next 90 days.</p>
              ) : (
                <div className="space-y-1">
                  {renewals.slice(0, 8).map(c => {
                    const d = differenceInDays(parseISO(c.renewalDate), new Date());
                    const label = d < 0 ? `${Math.abs(d)}d ago` : d === 0 ? 'Today' : `in ${d}d`;
                    const tone = d < 0 ? 'text-[#B91C1C]' : d <= 30 ? 'text-[#A16207]' : 'text-[#6B7280]';
                    return (
                      <a key={c.id} href={c.attioUrl || undefined} target="_blank" rel="noreferrer" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F9FAFB] dark:hover:bg-[#2D3748] transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#111827] dark:text-[#E8E8F0] truncate">{c.name}</p>
                          <p className="text-xs text-[#9CA3AF] truncate">{c.nextStep || format(parseISO(c.renewalDate), 'd MMM yyyy')}</p>
                        </div>
                        <span className={`text-xs font-semibold shrink-0 ${tone}`}>{label}</span>
                        {c.ownerName && (
                          <span title={c.ownerName} className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${getAvatarColor(c.ownerName)}`}>{getInitials(c.ownerName)}</span>
                        )}
                      </a>
                    );
                  })}
                </div>
              )}
              <button onClick={() => onNavigate('cs-overview')} className={linkClass}>Open client overview <ArrowRight className="w-3 h-3" /></button>
            </div>
          </div>

          {/* RIGHT */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => onNavigate('time-log')} className={`${cardClass} text-left`} style={cardShadow}>
                <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-[0.08em]">Your time today</p>
                <p className="text-2xl font-bold text-[#242450] dark:text-white mt-1">{fmtMinutes(minutesToday)}</p>
                <p className="text-xs text-[#9CA3AF] mt-0.5">{entriesToday} entr{entriesToday === 1 ? 'y' : 'ies'}</p>
              </button>
              <button onClick={() => onNavigate('bugs')} className={`${cardClass} text-left`} style={cardShadow}>
                <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-[0.08em]">Open issues</p>
                <p className={`text-2xl font-bold mt-1 ${openIssues ? 'text-[#B91C1C]' : 'text-[#242450] dark:text-white'}`}>{openIssues}</p>
                <p className="text-xs text-[#9CA3AF] mt-0.5">client issues and bugs</p>
              </button>
            </div>

            <div className={cardClass} style={cardShadow}>
              <WhosOutWidget onNavigate={onNavigate} />
            </div>

            <div className={cardClass} style={cardShadow}>
              <h2 className={sectionTitleClass}>Latest hub updates</h2>
              {changelogs.length === 0 ? (
                <p className="text-sm text-[#9CA3AF] py-4">No updates yet</p>
              ) : (
                <div className="space-y-2">
                  {changelogs.map(entry => (
                    <div key={entry.id} className="flex items-start gap-3 px-3 py-2.5">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${CHANGELOG_TYPE_STYLES[entry.type] || 'bg-[#F3F4F6] text-[#6B7280]'}`}>{entry.type}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#111827] dark:text-[#E8E8F0] truncate">{entry.title}</p>
                        <p className="text-xs text-[#9CA3AF]">{entry.date || (entry.created_date ? format(new Date(entry.created_date), 'd MMM yyyy') : '')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={() => onNavigate('changelog')} className={linkClass}>View all updates <ArrowRight className="w-3 h-3" /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
