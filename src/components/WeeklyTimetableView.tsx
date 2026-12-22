import { motion } from 'framer-motion';
import { CalendarRange } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SLOT_MAP, TIME_SLOTS } from '../data/initialData';
import { buildWeeklySchedule } from '../data/weeklyData';
import type { TimetableEntry } from '../types/schedule';

interface WeeklyTimetableViewProps {
  currentTodayTimetable: TimetableEntry[];
  defaultBatch?: 'all' | 'SY-A' | 'SY-B';
  subtitle?: string;
}

export function WeeklyTimetableView({
  currentTodayTimetable,
  defaultBatch = 'all',
  subtitle,
}: WeeklyTimetableViewProps) {
  const [batchFilter, setBatchFilter] = useState<'all' | 'SY-A' | 'SY-B'>(defaultBatch);

  const week = useMemo(
    () => buildWeeklySchedule(currentTodayTimetable),
    [currentTodayTimetable],
  );

  const modifiedTodayCount = currentTodayTimetable.filter((e) => e.modified).length;

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="glass-surface rounded-3xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-[26px] font-bold tracking-tight text-[#292329]">
              Weekly Timetable
            </h1>
            <p className="mt-1 text-[14px] text-[#3F3026]">
              {subtitle ??
                'Complete Monday–Friday schedule. Today (Monday) updates automatically whenever a disruption is resolved.'}
            </p>
          </div>

          <div
            className="flex items-center gap-1 rounded-xl bg-[#541426]/16 p-1 w-fit shrink-0"
            role="tablist"
            aria-label="Filter weekly timetable by batch"
          >
            {(['all', 'SY-A', 'SY-B'] as const).map((batch) => (
              <button
                key={batch}
                type="button"
                role="tab"
                aria-selected={batchFilter === batch}
                onClick={() => setBatchFilter(batch)}
                className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium transition-all whitespace-nowrap ${
                  batchFilter === batch
                    ? 'bg-[#FAF7F2] text-[#292329] shadow-sm'
                    : 'text-[#3F3026] hover:text-[#292329]'
                }`}
              >
                {batch === 'all' ? 'All Classes' : batch}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Weekly Grid */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-[#541426]/20 text-[12.5px] font-semibold text-[#3F3026]">
                <th className="py-3 pr-3 w-[96px]">Time</th>
                {week.map((day) => (
                  <th key={day.id} className="py-3 px-2.5">
                    <div className="flex items-center justify-between">
                      <span className={day.isToday ? 'text-[#541426]' : 'text-[#292329]'}>
                        {day.label}
                      </span>
                      {day.isToday && (
                        <span className="text-[11px] font-medium text-[#541426]">
                          Today{modifiedTodayCount > 0 ? ' · Updated' : ''}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#541426]/16">
              {TIME_SLOTS.map((slot) => (
                <tr key={slot.id} className="align-top">
                  <td className="py-4 pr-3 font-display text-[13.5px] font-semibold text-[#292329] tabular-nums whitespace-nowrap">
                    {slot.shortLabel}
                    <div className="text-[11px] font-sans font-normal text-[#3F3026] mt-0.5">
                      {slot.label}
                    </div>
                  </td>
                  {week.map((day) => {
                    const cells = day.entries.filter(
                      (e) =>
                        e.slotId === slot.id &&
                        (batchFilter === 'all' ? true : e.batch === batchFilter),
                    );
                    return (
                      <td
                        key={`${day.id}-${slot.id}`}
                        className={`py-3 px-2 ${day.isToday ? 'bg-[#541426]/[0.08]' : ''}`}
                      >
                        {cells.length === 0 ? (
                          <div className="rounded-xl border border-dashed border-[#541426]/25 bg-[#FAF7F2]/35 px-3 py-4 text-[12px] text-[#3F3026] text-center">
                            Free slot
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {cells.map((entry) => (
                              <div
                                key={entry.id}
                                className={`rounded-xl p-3 border text-[12.5px] transition-colors ${
                                  entry.modified
                                    ? 'bg-[#F5E8EC] border-[#781F35]/30'
                                    : 'bg-[#FAF7F2] border-[#541426]/18'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-semibold text-[#292329] truncate">
                                    {entry.subject}
                                  </span>
                                  <span className="text-[11px] font-medium text-[#3F3026] shrink-0">
                                    {entry.batch}
                                  </span>
                                </div>
                                <div className="mt-1 text-[#372820]">
                                  {entry.faculty}
                                  {entry.modified &&
                                    entry.originalFaculty &&
                                    entry.originalFaculty !== entry.faculty && (
                                      <span className="ml-1.5 text-[11px] text-[#3F3026] line-through">
                                        {entry.originalFaculty}
                                      </span>
                                    )}
                                </div>
                                <div className="mt-0.5 text-[11.5px] text-[#3F3026] flex items-center justify-between gap-1 tabular-nums">
                                  <span>
                                    {entry.room}
                                    {entry.modified &&
                                      entry.originalRoom &&
                                      entry.originalRoom !== entry.room && (
                                        <span className="ml-1 line-through">
                                          {entry.originalRoom}
                                        </span>
                                      )}
                                  </span>
                                  {entry.modified && (
                                    <span className="font-semibold text-[#541426]">Updated</span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile / Tablet Stacked Day Cards */}
        <div className="lg:hidden space-y-4">
          {week.map((day) => {
            const visibleEntries = day.entries.filter((e) =>
              batchFilter === 'all' ? true : e.batch === batchFilter,
            );
            return (
              <div
                key={day.id}
                className={`rounded-2xl border p-4 space-y-3 ${
                  day.isToday
                    ? 'border-[#781F35]/30 bg-[#F5E8EC]/50'
                    : 'border-[#541426]/18 bg-[#FAF7F2]'
                }`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#541426]/16">
                  <div className="flex items-center gap-2 font-display text-[16px] font-semibold text-[#292329]">
                    <CalendarRange className={`h-4 w-4 ${day.isToday ? 'text-[#541426]' : 'text-[#3F3026]'}`} />
                    {day.label}
                  </div>
                  {day.isToday && (
                    <span className="text-[12px] font-medium text-[#541426]">
                      Today{modifiedTodayCount > 0 ? ' · Updated' : ''}
                    </span>
                  )}
                </div>

                {visibleEntries.length === 0 ? (
                  <p className="text-[13px] text-[#3F3026]">No classes scheduled for {batchFilter}.</p>
                ) : (
                  <div className="divide-y divide-[#541426]/15">
                    {visibleEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="py-2.5 flex items-start justify-between gap-3 text-[13.5px]"
                      >
                        <div>
                          <div className="font-semibold text-[#292329]">
                            {entry.subject}{' '}
                            <span className="text-[12px] font-normal text-[#3F3026]">
                              · {entry.batch}
                            </span>
                          </div>
                          <div className="text-[12.5px] text-[#372820]">
                            {entry.faculty} · {entry.room}
                            {entry.modified && (
                              <span className="text-[#541426] font-medium"> · Updated</span>
                            )}
                          </div>
                        </div>
                        <span className="tabular-nums text-[12.5px] font-semibold text-[#292329] shrink-0">
                          {SLOT_MAP[entry.slotId].shortLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.section>
    </div>
  );
}
