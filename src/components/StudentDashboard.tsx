import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CalendarDays,
  CalendarRange,
  Check,
  Copy,
  FileDown,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SLOT_MAP } from '../data/initialData';
import type { StudentViewId, UserSession } from '../types/auth';
import type { NotificationItem, TimetableEntry } from '../types/schedule';
import { BrandMark } from './Sidebar';
import { WeeklyTimetableView } from './WeeklyTimetableView';

interface StudentDashboardProps {
  session: UserSession;
  activeView: StudentViewId;
  onSelectView: (view: StudentViewId) => void;
  currentTimetable: TimetableEntry[];
  notifications: NotificationItem[];
  onCopyText: (text: string, label?: string) => void;
  onExportPdf: (batchFilter: 'all' | 'SY-A' | 'SY-B') => void;
  onLogout: () => void;
}

const STUDENT_NAV: { id: StudentViewId; label: string; icon: typeof CalendarDays }[] = [
  { id: 'today', label: "Today's Schedule", icon: CalendarDays },
  { id: 'weekly', label: 'Weekly Timetable', icon: CalendarRange },
  { id: 'updates', label: 'Announcements', icon: Bell },
];

const STUDENT_VIEW_TITLES: Record<StudentViewId, string> = {
  today: "Today's Schedule",
  weekly: 'Weekly Timetable',
  updates: 'Announcements',
};

export function StudentDashboard({
  session,
  activeView,
  onSelectView,
  currentTimetable,
  notifications,
  onCopyText,
  onExportPdf,
  onLogout,
}: StudentDashboardProps) {
  const defaultBatch: 'all' | 'SY-A' | 'SY-B' = session.batch ?? 'all';
  const [batchFilter, setBatchFilter] = useState<'all' | 'SY-A' | 'SY-B'>(defaultBatch);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedId) return;
    const t = setTimeout(() => setCopiedId(null), 1800);
    return () => clearTimeout(t);
  }, [copiedId]);

  const todayClasses = useMemo(
    () =>
      batchFilter === 'all'
        ? currentTimetable
        : currentTimetable.filter((e) => e.batch === batchFilter),
    [currentTimetable, batchFilter],
  );

  const visibleNotifications = useMemo(
    () =>
      batchFilter === 'all'
        ? notifications
        : notifications.filter((n) => n.batch === batchFilter),
    [notifications, batchFilter],
  );

  const modifiedTodayCount = todayClasses.filter((e) => e.modified).length;
  const latestRelevantUpdate = visibleNotifications[0] ?? notifications[0] ?? null;

  const handleCopy = (id: string, text: string) => {
    onCopyText(text, 'Announcement copied');
    setCopiedId(id);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5 text-[#FAF7F2]">
      <div>
        <div className="flex items-start justify-between px-1 pb-7">
          <button
            type="button"
            onClick={() => {
              onSelectView('today');
              setMobileOpen(false);
            }}
            className="flex items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C991] rounded-lg"
          >
            <div className="mt-0.5">
              <BrandMark />
            </div>
            <div className="min-w-0">
              <div className="font-display text-[15.5px] font-bold tracking-[0.07em] text-[#FAF7F2] leading-tight">
                VELAPATRIKA
              </div>
              <div
                className="text-[12.5px] font-medium text-[#E5C991] leading-snug mt-0.5"
                style={{ fontFamily: 'var(--font-devanagari)' }}
                lang="mr"
              >
                वेळापत्रिका
              </div>
              <div className="text-[11px] text-[#FAF7F2]/70 leading-snug mt-1">
                Student Portal · Read-only
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-[#FAF7F2]/75 hover:bg-[#E5C991]/15 hover:text-[#FAF7F2]"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1.5" aria-label="Student navigation">
          {STUDENT_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            const count =
              item.id === 'updates' && notifications.length > 0
                ? notifications.length
                : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  setMobileOpen(false);
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all duration-150 ${
                  active
                    ? 'bg-gradient-gold text-[#292329] font-semibold shadow-[0_8px_20px_-8px_rgba(24,5,11,0.55)]'
                    : 'text-[#FAF7F2]/85 hover:bg-[#E5C991]/12 hover:text-[#FAF7F2]'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap shrink-0">
                  <Icon
                    className={`h-[18px] w-[18px] ${
                      active ? 'text-[#541426]' : 'text-[#E5C991] group-hover:text-[#FAF7F2]'
                    }`}
                  />
                  {item.label}
                </span>
                {count !== null && (
                  <span
                    className={`tabular-nums text-[12px] font-semibold ${
                      active ? 'text-[#541426]' : 'text-[#E5C991]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#E5C991]/25 pt-4 space-y-3">
        <div className="px-2">
          <div className="text-[13.5px] font-semibold text-[#FAF7F2] truncate">
            {session.name}
          </div>
          <div className="text-[12px] text-[#FAF7F2]/70 mt-0.5 tabular-nums">
            {session.designation ?? `Student · ${session.batch ?? 'All'}`} · {session.userId}
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5C991]/30 bg-transparent px-3 py-2 text-[13px] font-medium text-[#FAF7F2]/90 hover:bg-[#E5C991]/12 hover:border-[#E5C991]/55 transition-colors whitespace-nowrap"
        >
          <LogOut className="h-3.5 w-3.5 text-[#E5C991]" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen app-mesh flex">
      <aside className="hidden lg:flex lg:w-[252px] lg:shrink-0 lg:flex-col glass-sidebar min-h-screen sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#240810]/65 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-[268px] max-w-[85vw] bg-[#541426] shadow-2xl border-r border-[#E5C991]/30">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E5C991]/25 bg-[#541426]/82 backdrop-blur-xl px-5 sm:px-8 h-16">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-[#FAF7F2]/85 hover:bg-[#E5C991]/15 hover:text-[#FAF7F2]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-[14px] min-w-0">
              <span className="hidden sm:inline font-display tracking-[0.06em] text-[12.5px] font-semibold text-[#E5C991] whitespace-nowrap">
                VELAPATRIKA
              </span>
              <span className="hidden sm:inline text-[#E5C991]/40">/</span>
              <span className="font-display font-semibold text-[#FAF7F2] truncate">
                {STUDENT_VIEW_TITLES[activeView]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onExportPdf(batchFilter)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-gold px-3.5 py-2 text-[13px] font-semibold text-[#292329] shadow-[0_6px_18px_-6px_rgba(24,5,11,0.5)] hover:opacity-95 transition-all whitespace-nowrap shrink-0"
          >
            <FileDown className="h-3.5 w-3.5" />
            Export PDF
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1220px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeView === 'today' && (
                <div className="space-y-6">
                  {/* Welcome / Summary */}
                  <section className="glass-surface rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div>
                      <p className="text-[13px] font-semibold text-[#541426]">
                        Good day, {session.name.split(' ')[0]} · {session.department}
                      </p>
                      <h1 className="mt-1.5 font-display text-[28px] sm:text-[32px] font-bold tracking-tight text-[#292329] leading-tight">
                        Today&apos;s Classes
                      </h1>
                      <p className="mt-1.5 text-[14px] text-[#3F3026]">
                        {todayClasses.length}{' '}
                        {todayClasses.length === 1 ? 'session' : 'sessions'} scheduled from 10:00 – 13:00
                        {modifiedTodayCount > 0 &&
                          ` · ${modifiedTodayCount} recently updated by faculty`}
                      </p>
                    </div>

                    <div
                      className="flex items-center gap-1 rounded-xl bg-[#541426]/16 p-1 border border-[#541426]/15 w-fit shrink-0"
                      role="tablist"
                      aria-label="Filter by class batch"
                    >
                      {(['SY-A', 'SY-B', 'all'] as const).map((batch) => (
                        <button
                          key={batch}
                          type="button"
                          role="tab"
                          aria-selected={batchFilter === batch}
                          onClick={() => setBatchFilter(batch)}
                          className={`rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition-all whitespace-nowrap ${
                            batchFilter === batch
                              ? 'bg-[#FAF7F2] text-[#292329] shadow-sm'
                              : 'text-[#3A2820] hover:text-[#292329]'
                          }`}
                        >
                          {batch === 'all' ? 'All Classes' : batch}
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Latest Schedule Change Alert */}
                  {latestRelevantUpdate && (
                    <section className="rounded-2xl p-5 bg-[#FAF7F2] border border-[#E5C991] shadow-[0_12px_28px_-14px_rgba(24,5,11,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-[#781F35] p-2 text-[#E5C991] shrink-0">
                          <Bell className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-[12.5px] font-semibold text-[#781F35]">
                            Latest Schedule Update · {latestRelevantUpdate.batch}
                          </div>
                          <p className="mt-1 text-[14px] text-[#292329] leading-relaxed">
                            {latestRelevantUpdate.message}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectView('updates')}
                        className="text-[13px] font-semibold text-[#781F35] hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
                      >
                        View all updates
                      </button>
                    </section>
                  )}

                  {/* Read-only Timetable */}
                  <section className="glass-panel rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-[18px] font-semibold text-[#292329]">
                        {batchFilter === 'all' ? 'SY-A & SY-B Schedule' : `${batchFilter} Schedule`}
                      </h2>
                      <span className="text-[12.5px] font-medium text-[#3F3026]">
                        Read-only · Live synced
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-2xl bg-[#FAF7F2] border border-[#E5C991]/55">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E7DCCE] bg-[#F3ECE2] text-[12px] font-semibold text-[#5B4B44]">
                            <th className="py-3 pl-5 pr-4">Time</th>
                            <th className="py-3 pr-4">Class</th>
                            <th className="py-3 pr-4">Subject</th>
                            <th className="py-3 pr-4">Faculty</th>
                            <th className="py-3 pr-5 text-right">Room / Lab</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EDE4D8] text-[14px]">
                          {todayClasses.map((entry) => {
                            const slot = SLOT_MAP[entry.slotId];
                            const timeChanged =
                              entry.modified &&
                              entry.originalSlotId &&
                              entry.originalSlotId !== entry.slotId;
                            const facultyChanged =
                              entry.modified &&
                              entry.originalFaculty &&
                              entry.originalFaculty !== entry.faculty;
                            const roomChanged =
                              entry.modified &&
                              entry.originalRoom &&
                              entry.originalRoom !== entry.room;

                            return (
                              <tr
                                key={entry.id}
                                className={
                                  entry.modified ? 'bg-[#F5E8EC]/85' : 'hover:bg-[#F6EFE6]/70'
                                }
                              >
                                <td className="py-4 pl-5 pr-4 tabular-nums whitespace-nowrap align-top">
                                  <div
                                    className={`font-semibold ${
                                      timeChanged ? 'text-[#781F35]' : 'text-[#292329]'
                                    }`}
                                  >
                                    {slot.label}
                                  </div>
                                  {timeChanged && entry.originalSlotId && (
                                    <div className="text-[12px] text-[#786D70] line-through">
                                      {SLOT_MAP[entry.originalSlotId].label}
                                    </div>
                                  )}
                                </td>
                                <td className="py-4 pr-4 text-[#5A5054] font-medium whitespace-nowrap align-top">
                                  {entry.batch}
                                </td>
                                <td className="py-4 pr-4 align-top">
                                  <div className="font-semibold text-[#292329]">
                                    {entry.subject}
                                  </div>
                                  <div className="text-[12px] text-[#786D70] mt-0.5">
                                    {entry.type === 'lab' ? 'Lab session' : 'Lecture'}
                                    {entry.modified && (
                                      <span className="text-[#781F35] font-semibold">
                                        {' '}
                                        · Schedule updated
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-4 pr-4 whitespace-nowrap align-top">
                                  <div
                                    className={`font-medium ${
                                      facultyChanged
                                        ? 'text-[#781F35] font-semibold'
                                        : 'text-[#292329]'
                                    }`}
                                  >
                                    {entry.faculty} Sir
                                  </div>
                                  {facultyChanged && entry.originalFaculty && (
                                    <div className="text-[12px] text-[#786D70] line-through">
                                      {entry.originalFaculty} Sir
                                    </div>
                                  )}
                                </td>
                                <td className="py-4 pr-5 text-right tabular-nums whitespace-nowrap align-top">
                                  <div
                                    className={`font-medium ${
                                      roomChanged
                                        ? 'text-[#781F35] font-semibold'
                                        : 'text-[#292329]'
                                    }`}
                                  >
                                    {entry.room}
                                  </div>
                                  {roomChanged && entry.originalRoom && (
                                    <div className="text-[12px] text-[#786D70] line-through">
                                      {entry.originalRoom}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              )}

              {activeView === 'weekly' && (
                <WeeklyTimetableView
                  currentTodayTimetable={currentTimetable}
                  defaultBatch={defaultBatch}
                  subtitle="Your full Monday–Friday schedule. Changes resolved by faculty appear here automatically."
                />
              )}

              {activeView === 'updates' && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <section className="glass-surface rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="font-display text-[26px] font-bold tracking-tight text-[#292329]">
                        Schedule Announcements
                      </h1>
                      <p className="mt-1 text-[14px] text-[#3F3026]">
                        Live notifications whenever lecture timings, faculty, or rooms change.
                      </p>
                    </div>
                    <div
                      className="flex items-center gap-1 rounded-xl bg-[#541426]/16 p-1 border border-[#541426]/15 w-fit shrink-0"
                      role="tablist"
                    >
                      {(['SY-A', 'SY-B', 'all'] as const).map((batch) => (
                        <button
                          key={batch}
                          type="button"
                          role="tab"
                          aria-selected={batchFilter === batch}
                          onClick={() => setBatchFilter(batch)}
                          className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition-all whitespace-nowrap ${
                            batchFilter === batch
                              ? 'bg-[#FAF7F2] text-[#292329] shadow-sm'
                              : 'text-[#3A2820] hover:text-[#292329]'
                          }`}
                        >
                          {batch === 'all' ? 'All' : batch}
                        </button>
                      ))}
                    </div>
                  </section>

                  {visibleNotifications.length === 0 ? (
                    <section className="glass-panel rounded-3xl p-12 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#781F35] text-[#E5C991]">
                        <Bell className="h-6 w-6" />
                      </div>
                      <h2 className="mt-4 font-display text-[19px] font-semibold text-[#292329]">
                        No schedule changes right now
                      </h2>
                      <p className="mt-2 text-[14px] text-[#3F3026] max-w-md mx-auto">
                        All classes are running as originally scheduled. Any updates published by faculty will appear here immediately.
                      </p>
                    </section>
                  ) : (
                    <div className="space-y-4">
                      {visibleNotifications.map((item) => (
                        <article
                          key={item.id}
                          className="glass-panel rounded-3xl p-6 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#3F3026]">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#541426]">{item.batch}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#292329]">{item.subject}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {new Date(item.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <span className="tabular-nums font-medium">
                              {SLOT_MAP[item.newSlotId].shortLabel} · {item.newFaculty} ·{' '}
                              {item.newRoom}
                            </span>
                          </div>
                          <p className="text-[15px] leading-relaxed text-[#292329] bg-[#FAF7F2] rounded-2xl p-4 border border-[#8E6A2E]/25">
                            {item.message}
                          </p>
                          <div className="flex items-center justify-between text-[12.5px] text-[#3F3026]">
                            <span className="tabular-nums">
                              Previous: {SLOT_MAP[item.oldSlotId].shortLabel} · {item.oldFaculty} ·{' '}
                              {item.oldRoom}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(item.id, item.message)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-primary px-3 py-1.5 text-[12.5px] font-semibold text-[#FAF7F2] hover:opacity-95 transition-opacity"
                            >
                              {copiedId === item.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#E5C991]" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5 text-[#E5C991]" />
                                  Copy
                                </>
                              )}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
