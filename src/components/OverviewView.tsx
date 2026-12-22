import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FileDown,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import {
  EXAMPLE_PROMPTS,
  formatSlotList,
  getFacultyDisplayTitle,
  SLOT_MAP,
} from '../data/initialData';
import type { AvailableResourceSummary } from '../engine/scheduler';
import type {
  DisruptionRecord,
  ResourceConstraint,
  TimetableEntry,
  ValidationResult,
  ViewId,
} from '../types/schedule';

interface OverviewViewProps {
  currentTimetable: TimetableEntry[];
  constraints: ResourceConstraint[];
  history: DisruptionRecord[];
  validation: ValidationResult;
  availability: AvailableResourceSummary;
  onNavigate: (view: ViewId) => void;
  onQuickRescue: (prompt: string) => void;
  onExportPdf: () => void;
}

export function OverviewView({
  currentTimetable,
  constraints,
  history,
  validation,
  availability,
  onNavigate,
  onQuickRescue,
  onExportPdf,
}: OverviewViewProps) {
  const [quickPrompt, setQuickPrompt] = useState('');

  const resolvedCount = history.filter((h) => h.status === 'resolved').length;
  const unresolvedCount = history.filter((h) => h.status === 'no_solution').length;
  const activeDisruptions = constraints.length + unresolvedCount;
  const modifiedCount = currentTimetable.filter((e) => e.modified).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickPrompt.trim();
    if (!trimmed) {
      onNavigate('rescue');
      return;
    }
    onQuickRescue(trimmed);
  };

  const kpis = [
    {
      label: "Today's classes",
      value: currentTimetable.length,
      detail:
        modifiedCount > 0
          ? `${modifiedCount} rescheduled today`
          : 'SY-A & SY-B sessions',
      icon: CalendarDays,
      accent: 'text-[#541426] bg-[#541426]/16',
    },
    {
      label: 'Active disruptions',
      value: activeDisruptions,
      detail:
        unresolvedCount > 0
          ? `${unresolvedCount} needing manual review`
          : constraints.length > 0
            ? `${constraints.length} constraint active`
            : 'Schedule running smoothly',
      icon: ShieldAlert,
      accent:
        unresolvedCount > 0
          ? 'text-[#8B1A2B] bg-[#FAF7F2]/80'
          : constraints.length > 0
            ? 'text-[#D97706] bg-[#FAF7F2]/80'
            : 'text-[#3F3026] bg-[#541426]/16',
    },
    {
      label: 'Resolved disruptions',
      value: resolvedCount,
      detail: validation.isValid ? 'Zero conflicts verified' : 'Conflicts detected',
      icon: CheckCircle2,
      accent: 'text-[#0B5A3C] bg-[#FAF7F2]/80',
    },
    {
      label: 'Available faculty',
      value: availability.availableFacultyCount,
      detail: 'With open slots today',
      icon: Users,
      accent: 'text-[#4E3610] bg-[#FAF7F2]/75',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero quick rescue banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="glass-surface relative overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-[#541426]/22 via-[#FAF7F2]/25 to-[#E5C991]/28 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="text-[13px] font-medium text-[#541426]">
              Coordinator Dashboard · Today, 10:00 – 13:00
            </p>
            <h1 className="mt-2 font-display text-[30px] sm:text-[36px] font-bold tracking-tight text-[#292329] leading-[1.12] [text-wrap:balance]">
              Where every schedule{' '}
              <span className="font-accent font-normal text-gradient-primary text-[1.12em]">
                finds its order.
              </span>
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#3F3026]">
              Describe a sudden leave, room outage, or lab breakdown. VELAPATRIKA finds
              conflict-free replacements, validates every slot, and drafts student updates.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="w-full lg:w-[420px] shrink-0 space-y-3"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="e.g. Patil sir is on leave after 11."
                aria-label="Quick disruption input"
                className="flex-1 rounded-xl border border-[#8E6A2E]/35 bg-[#FAF7F2] px-4 py-3 text-[14px] text-[#292329] placeholder:text-[#6B5A50] shadow-sm focus:border-[#541426] focus:outline-none focus:ring-2 focus:ring-[#541426]/15"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-primary px-5 py-3 text-[14px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(44,10,20,0.5)] hover:opacity-95 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4" />
                Resolve
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-[#3F3026]">
              <span>Try:</span>
              {EXAMPLE_PROMPTS.slice(0, 3).map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => onQuickRescue(ex.prompt)}
                  className="underline decoration-[#541426]/45 underline-offset-2 hover:text-[#541426] hover:decoration-[#541426] transition-colors whitespace-nowrap"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </form>
        </div>
      </motion.section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-2xl p-5"
            >
              <div className="flex items-start justify-between">
                <div className="text-[13px] font-medium text-[#3F3026]">{kpi.label}</div>
                <div className={`rounded-xl p-2 ${kpi.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-display text-[32px] font-bold tracking-tight text-[#292329] tabular-nums leading-none">
                {kpi.value}
              </div>
              <div className="mt-2 text-[12.5px] text-[#3F3026]">{kpi.detail}</div>
            </motion.div>
          );
        })}
      </section>

      {/* Main Content Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Timetable preview */}
        <div className="xl:col-span-7 glass-panel rounded-3xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#541426]/18">
            <div>
              <h2 className="font-display text-[19px] font-semibold text-[#292329]">
                Today&apos;s Timetable
              </h2>
              <p className="text-[13px] text-[#3F3026] mt-0.5">
                {validation.isValid
                  ? 'All classes verified conflict-free'
                  : `${validation.conflicts.length} scheduling conflict(s) detected`}
                {modifiedCount > 0 && ` · ${modifiedCount} updated`}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onExportPdf}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-3 py-2 text-[13px] font-medium text-[#372820] hover:border-[#541426] hover:text-[#541426] transition-colors whitespace-nowrap shrink-0"
              >
                <FileDown className="h-3.5 w-3.5" />
                Export PDF
              </button>
              <button
                type="button"
                onClick={() => onNavigate('timetable')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-3.5 py-2 text-[13px] font-medium text-[#292329] hover:border-[#541426] hover:text-[#541426] transition-colors whitespace-nowrap shrink-0"
              >
                View full schedule
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto mt-4 rounded-2xl bg-[#FAF7F2] border border-[#E5C991]/55">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E7DCCE] bg-[#F3ECE2] text-[12px] font-semibold text-[#5B4B44]">
                  <th className="py-3 pl-4 pr-4">Time</th>
                  <th className="py-3 pr-4">Batch</th>
                  <th className="py-3 pr-4">Subject</th>
                  <th className="py-3 pr-4">Faculty</th>
                  <th className="py-3 pr-4 text-right">Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE4D8] text-[14px]">
                {currentTimetable.map((entry) => {
                  const slot = SLOT_MAP[entry.slotId];
                  return (
                    <tr
                      key={entry.id}
                      className={`transition-colors ${
                        entry.modified ? 'bg-[#F5E8EC]/85' : 'hover:bg-[#F6EFE6]/70'
                      }`}
                    >
                      <td className="py-3.5 pl-4 pr-4 font-semibold text-[#292329] tabular-nums whitespace-nowrap">
                        {slot.shortLabel}
                      </td>
                      <td className="py-3.5 pr-4 text-[#5A5054] font-medium whitespace-nowrap">
                        {entry.batch}
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-[#292329]">{entry.subject}</div>
                        <div className="text-[12px] text-[#786D70]">
                          {entry.type === 'lab' ? 'Lab session' : 'Lecture'}
                          {entry.modified ? ' · Updated' : ''}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-[#292329] whitespace-nowrap">
                        {entry.faculty}
                        {entry.originalFaculty && entry.originalFaculty !== entry.faculty && (
                          <div className="text-[11.5px] text-[#786D70] line-through">
                            {entry.originalFaculty}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-right text-[#292329] tabular-nums whitespace-nowrap">
                        {entry.room}
                        {entry.originalRoom && entry.originalRoom !== entry.room && (
                          <div className="text-[11.5px] text-[#786D70] line-through">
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
        </div>

        {/* Right column: Recent Activity + Available Faculty */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          {/* Available Faculty */}
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#541426]/18">
              <h2 className="font-display text-[17px] font-semibold text-[#292329]">
                Faculty Availability
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('timetable')}
                className="text-[12.5px] font-medium text-[#541426] hover:underline whitespace-nowrap"
              >
                Open matrix
              </button>
            </div>
            <div className="mt-3 divide-y divide-[#541426]/15">
              {availability.facultyBySlot.map((fac) => {
                const freeSlots = fac.slots.filter((s) => s.state === 'free').map((s) => s.slotId);
                const blockedSlots = fac.slots
                  .filter((s) => s.state === 'unavailable')
                  .map((s) => s.slotId);
                return (
                  <div
                    key={fac.name}
                    className="flex items-center justify-between py-2.5 text-[13.5px]"
                  >
                    <div>
                      <div className="font-medium text-[#292329]">{getFacultyDisplayTitle(fac.name)}</div>
                      <div className="text-[12px] text-[#3F3026]">{fac.department}</div>
                    </div>
                    <div className="text-right tabular-nums">
                      {freeSlots.length > 0 ? (
                        <div className="text-[12.5px] font-medium text-[#0B5A3C]">
                          Free {formatSlotList(freeSlots)}
                        </div>
                      ) : (
                        <div className="text-[12.5px] text-[#3F3026]">No open slots</div>
                      )}
                      {blockedSlots.length > 0 && (
                        <div className="text-[11.5px] text-[#8B1A2B]">
                          Unavailable {formatSlotList(blockedSlots)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-panel rounded-3xl p-6 flex-1">
            <div className="flex items-center justify-between pb-4 border-b border-[#541426]/18">
              <h2 className="font-display text-[17px] font-semibold text-[#292329]">
                Recent Activity
              </h2>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="text-[12.5px] font-medium text-[#541426] hover:underline whitespace-nowrap"
                >
                  View all
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="py-7 text-center">
                <p className="text-[14px] text-[#3F3026]">
                  No disruptions handled yet today.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('rescue')}
                  className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#541426] hover:underline"
                >
                  Launch AI Rescue Assistant
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                {history.slice(0, 3).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-start justify-between gap-3 py-2 border-b last:border-b-0 border-[#541426]/20/50"
                  >
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-medium text-[#292329] truncate">
                        &ldquo;{rec.rawInput}&rdquo;
                      </div>
                      <div className="mt-0.5 text-[12px] text-[#3F3026]">
                        {rec.status === 'resolved'
                          ? `Resolved · ${rec.changes.length} class updated`
                          : rec.status === 'no_solution'
                            ? 'No valid replacement found'
                            : 'No classes affected'}
                      </div>
                    </div>
                    <span
                      className={`text-[12px] font-medium whitespace-nowrap shrink-0 ${
                        rec.status === 'resolved'
                          ? 'text-[#0B5A3C]'
                          : rec.status === 'no_solution'
                            ? 'text-[#8B1A2B]'
                            : 'text-[#3F3026]'
                      }`}
                    >
                      {new Date(rec.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
