import { motion } from 'framer-motion';
import {
  CheckCircle2,
  FileDown,
  Loader2,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SLOT_MAP, TIME_SLOTS } from '../data/initialData';
import type { AvailableResourceSummary } from '../engine/scheduler';
import type { TimetableEntry, ValidationResult } from '../types/schedule';

interface TimetableViewProps {
  originalTimetable: TimetableEntry[];
  currentTimetable: TimetableEntry[];
  validation: ValidationResult;
  availability: AvailableResourceSummary;
  onReset: () => void;
  onExportPdf: (batchFilter: 'all' | 'SY-A' | 'SY-B') => void;
}

type ScheduleMode = 'updated' | 'original' | 'compare';

export function TimetableView({
  originalTimetable,
  currentTimetable,
  validation,
  availability,
  onReset,
  onExportPdf,
}: TimetableViewProps) {
  const [mode, setMode] = useState<ScheduleMode>('updated');
  const [batchFilter, setBatchFilter] = useState<'all' | 'SY-A' | 'SY-B'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    try {
      onExportPdf(batchFilter);
    } finally {
      window.setTimeout(() => setIsExporting(false), 300);
    }
  };

  const modifiedCount = currentTimetable.filter((e) => e.modified).length;

  const filterRows = (rows: TimetableEntry[]) => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (batchFilter !== 'all' && row.batch !== batchFilter) return false;
      if (!q) return true;
      return (
        row.subject.toLowerCase().includes(q) ||
        row.faculty.toLowerCase().includes(q) ||
        row.room.toLowerCase().includes(q) ||
        row.batch.toLowerCase().includes(q)
      );
    });
  };

  const displayedUpdated = useMemo(
    () => filterRows(currentTimetable),
    [currentTimetable, batchFilter, searchQuery],
  );
  const displayedOriginal = useMemo(
    () => filterRows(originalTimetable),
    [originalTimetable, batchFilter, searchQuery],
  );

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="glass-surface rounded-3xl p-6 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-[26px] font-bold tracking-tight text-[#292329]">
              Today&apos;s Timetable
            </h1>
            <p className="mt-1 text-[14px] text-[#3F3026]">
              {modifiedCount > 0
                ? `${modifiedCount} ${modifiedCount === 1 ? 'session' : 'sessions'} modified from the original schedule.`
                : 'Showing the baseline schedule for SY-A and SY-B (10:00 – 13:00).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Segmented Mode Control */}
            <div
              className="flex items-center gap-1 rounded-xl bg-[#541426]/16 p-1"
              role="tablist"
              aria-label="Schedule view mode"
            >
              {(
                [
                  ['updated', 'Updated'],
                  ['original', 'Original'],
                  ['compare', 'Compare'],
                ] as [ScheduleMode, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mode === id}
                  onClick={() => setMode(id)}
                  className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-all whitespace-nowrap ${
                    mode === id
                      ? 'bg-[#FAF7F2] text-[#292329] shadow-sm'
                      : 'text-[#3F3026] hover:text-[#292329]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting || displayedUpdated.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#541426] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-[#3B0E1A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <FileDown className="h-3.5 w-3.5" />
                  Export PDF
                </>
              )}
            </button>

            {modifiedCount > 0 && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-3.5 py-2 text-[13px] font-medium text-[#372820] hover:text-[#292329] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#541426]/18">
          <div className="flex items-center gap-1 rounded-xl bg-[#541426]/16 border border-[#541426]/15 p-1 w-fit">
            {(['all', 'SY-A', 'SY-B'] as const).map((batch) => (
              <button
                key={batch}
                type="button"
                onClick={() => setBatchFilter(batch)}
                className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-all whitespace-nowrap ${
                  batchFilter === batch
                    ? 'bg-[#FAF7F2] text-[#292329] shadow-sm'
                    : 'text-[#3F3026] hover:text-[#292329]'
                }`}
              >
                {batch === 'all' ? 'All Batches' : batch}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B5A50]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject, faculty, room..."
              aria-label="Filter timetable"
              className="w-full rounded-xl border border-[#541426]/20 bg-[#FAF7F2] pl-9 pr-3 py-2 text-[13.5px] text-[#292329] placeholder:text-[#6B5A50] focus:border-[#541426] focus:outline-none focus:ring-2 focus:ring-[#541426]/15"
            />
          </div>
        </div>

        {/* Schedule Tables */}
        {mode === 'compare' ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pt-2">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[#3F3026] mb-3">
                Original Schedule
              </h2>
              <ScheduleTable rows={displayedOriginal} showDiff={false} />
            </div>
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[#541426] mb-3">
                Updated Schedule
              </h2>
              <ScheduleTable rows={displayedUpdated} showDiff={true} />
            </div>
          </div>
        ) : (
          <ScheduleTable
            rows={mode === 'updated' ? displayedUpdated : displayedOriginal}
            showDiff={mode === 'updated'}
          />
        )}
      </motion.section>

      {/* Deterministic Conflict Validation Bar */}
      <section className="glass-panel rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {validation.isValid ? (
              <ShieldCheck className="h-5 w-5 text-[#0B5A3C]" />
            ) : (
              <XCircle className="h-5 w-5 text-[#8B1A2B]" />
            )}
            <h2 className="font-display text-[17px] font-semibold text-[#292329]">
              {validation.isValid
                ? 'Conflict Validation Passed — Zero Clashes'
                : `${validation.conflicts.length} Conflict(s) Detected`}
            </h2>
          </div>
          <div className="text-[12.5px] text-[#3F3026]">
            Deterministic rule check on current timetable
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-[13px]">
          {[
            ['Teacher uniqueness', validation.checks.facultyUnique],
            ['Batch uniqueness', validation.checks.batchUnique],
            ['Room uniqueness', validation.checks.roomUnique],
            ['Lab-room matching', validation.checks.labIntegrity],
            ['Active constraints', validation.checks.constraintCompliance],
          ].map(([label, ok]) => (
            <div key={String(label)} className="flex items-center gap-2 text-[#292329]">
              {ok ? (
                <CheckCircle2 className="h-4 w-4 text-[#0B5A3C] shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 text-[#8B1A2B] shrink-0" />
              )}
              <span className="truncate">{label}</span>
            </div>
          ))}
        </div>

        {validation.conflicts.length > 0 && (
          <div className="mt-4 pt-3 border-t border-[#541426]/18 space-y-1.5 text-[13px] text-[#8B1A2B]">
            {validation.conflicts.map((c, idx) => (
              <div key={idx}>{c.message}</div>
            ))}
          </div>
        )}
      </section>

      {/* Resource Availability Matrix */}
      <section className="glass-panel rounded-3xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-[18px] font-semibold text-[#292329]">
            Resource Availability Matrix
          </h2>
          <p className="text-[13px] text-[#3F3026] mt-0.5">
            Live allocation across faculty, classrooms, and labs derived from the active timetable.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl bg-[#FAF7F2] border border-[#E5C991]/55">
          <table className="w-full text-left border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-[#E7DCCE] bg-[#F3ECE2] text-[12px] font-semibold text-[#5B4B44]">
                <th className="py-3 pl-4 pr-4">Resource</th>
                <th className="py-3 pr-4">Type</th>
                {TIME_SLOTS.map((slot) => (
                  <th key={slot.id} className="py-3 px-3 tabular-nums">
                    {slot.shortLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE4D8]">
              {availability.facultyBySlot.map((fac) => (
                <tr key={fac.name} className="hover:bg-[#F6EFE6]/70">
                  <td className="py-3 pl-4 pr-4 font-semibold text-[#292329] whitespace-nowrap">
                    {fac.displayTitle}
                  </td>
                  <td className="py-3 pr-4 text-[#786D70] whitespace-nowrap">Faculty</td>
                  {fac.slots.map((s) => (
                    <td key={s.slotId} className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`text-[12.5px] font-medium ${
                          s.state === 'free'
                            ? 'text-[#0B5A3C]'
                            : s.state === 'unavailable'
                              ? 'text-[#8B1A2B]'
                              : s.state === 'teaching'
                                ? 'text-[#292329]'
                                : 'text-[#8C7F78]'
                        }`}
                      >
                        {s.detail}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
              {availability.roomsBySlot.map((room) => (
                <tr key={room.name} className="hover:bg-[#F6EFE6]/70">
                  <td className="py-3 pl-4 pr-4 font-semibold text-[#292329] whitespace-nowrap">
                    {room.name}
                  </td>
                  <td className="py-3 pr-4 text-[#786D70] capitalize whitespace-nowrap">
                    {room.type}
                  </td>
                  {room.slots.map((s) => (
                    <td key={s.slotId} className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`text-[12.5px] font-medium ${
                          s.state === 'free'
                            ? 'text-[#0B5A3C]'
                            : s.state === 'unavailable'
                              ? 'text-[#8B1A2B]'
                              : s.state === 'occupied'
                                ? 'text-[#292329]'
                                : 'text-[#8C7F78]'
                        }`}
                      >
                        {s.detail}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ScheduleTable({ rows, showDiff }: { rows: TimetableEntry[]; showDiff: boolean }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-[#541426]/18 bg-[#FAF7F2]/80 p-8 text-center text-[14px] text-[#3F3026]">
        No classes match your current filter.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl bg-[#FAF7F2] border border-[#E5C991]/55">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#E7DCCE] bg-[#F3ECE2] text-[12px] font-semibold text-[#5B4B44]">
            <th className="py-3 pl-4 pr-4">Time</th>
            <th className="py-3 pr-4">Batch</th>
            <th className="py-3 pr-4">Subject</th>
            <th className="py-3 pr-4">Faculty</th>
            <th className="py-3 pr-4 text-right">Room / Lab</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EDE4D8] text-[14px]">
          {rows.map((entry) => {
            const isModified = showDiff && entry.modified;
            const timeChanged = isModified && entry.originalSlotId && entry.originalSlotId !== entry.slotId;
            const facultyChanged =
              isModified && entry.originalFaculty && entry.originalFaculty !== entry.faculty;
            const roomChanged = isModified && entry.originalRoom && entry.originalRoom !== entry.room;

            return (
              <tr
                key={entry.id}
                className={`transition-colors ${
                  isModified ? 'bg-[#F5E8EC]/85' : 'hover:bg-[#F6EFE6]/70'
                }`}
              >
                <td className="py-4 pl-4 pr-4 tabular-nums whitespace-nowrap align-top">
                  <div className={`font-semibold ${timeChanged ? 'text-[#781F35]' : 'text-[#292329]'}`}>
                    {SLOT_MAP[entry.slotId].shortLabel}
                  </div>
                  {timeChanged && entry.originalSlotId && (
                    <div className="text-[12px] text-[#786D70] line-through">
                      {SLOT_MAP[entry.originalSlotId].shortLabel}
                    </div>
                  )}
                </td>

                <td className="py-4 pr-4 font-medium text-[#5A5054] whitespace-nowrap align-top">
                  {entry.batch}
                </td>

                <td className="py-4 pr-4 align-top">
                  <div className="font-semibold text-[#292329]">{entry.subject}</div>
                  <div className="mt-0.5 text-[12px] text-[#786D70]">
                    {entry.type === 'lab' ? 'Lab session' : 'Lecture'}
                    {isModified && (
                      <span className="text-[#781F35] font-semibold"> · Modified</span>
                    )}
                  </div>
                  {isModified && entry.modificationReason && (
                    <p className="mt-1.5 text-[12px] text-[#5A5054] leading-relaxed max-w-md">
                      {entry.modificationReason}
                    </p>
                  )}
                </td>

                <td className="py-4 pr-4 whitespace-nowrap align-top">
                  <div
                    className={`font-medium ${
                      facultyChanged ? 'text-[#781F35] font-semibold' : 'text-[#292329]'
                    }`}
                  >
                    {entry.faculty}
                  </div>
                  {facultyChanged && entry.originalFaculty && (
                    <div className="text-[12px] text-[#786D70] line-through">
                      {entry.originalFaculty}
                    </div>
                  )}
                </td>

                <td className="py-4 pr-4 text-right tabular-nums whitespace-nowrap align-top">
                  <div
                    className={`font-medium ${
                      roomChanged ? 'text-[#781F35] font-semibold' : 'text-[#292329]'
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
  );
}
