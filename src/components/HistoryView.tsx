import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  History,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { formatSlotList, getFacultyDisplayTitle, SLOT_MAP } from '../data/initialData';
import type { DisruptionRecord, ResourceConstraint, ViewId } from '../types/schedule';

interface HistoryViewProps {
  history: DisruptionRecord[];
  constraints: ResourceConstraint[];
  onReset: () => void;
  onNavigate: (view: ViewId) => void;
}

export function HistoryView({
  history,
  constraints,
  onReset,
  onNavigate,
}: HistoryViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="glass-surface rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-[26px] font-bold tracking-tight text-[#292329]">
            Disruption History
          </h1>
          <p className="mt-1 text-[14px] text-[#3F3026]">
            Sequential log of every reported issue, preserved constraints, and validation results.
          </p>
        </div>

        {(history.length > 0 || constraints.length > 0) && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmingReset ? (
              <>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-3.5 py-2 text-[13px] font-medium text-[#372820] hover:bg-[#FAF7F2]/92 whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingReset(false);
                    onReset();
                  }}
                  className="rounded-xl bg-[#C63D4F] px-3.5 py-2 text-[13px] font-semibold text-white hover:opacity-95 whitespace-nowrap"
                >
                  Confirm Reset
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-4 py-2 text-[13px] font-medium text-[#372820] hover:text-[#292329] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset All Data
              </button>
            )}
          </div>
        )}
      </motion.section>

      {/* Active Sequential Constraints */}
      {constraints.length > 0 && (
        <section className="glass-panel rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-[17px] font-semibold text-[#292329]">
            Active Unavailability Constraints
          </h2>
          <p className="text-[13px] text-[#3F3026]">
            Subsequent disruptions respect all constraints below so earlier issues are never accidentally reintroduced.
          </p>
          <div className="divide-y divide-[#541426]/16 pt-1">
            {constraints.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[13.5px]"
              >
                <div>
                  <span className="font-semibold text-[#292329]">
                    {c.resourceType === 'faculty'
                      ? getFacultyDisplayTitle(c.resourceName)
                      : c.resourceName}
                  </span>
                  <span className="text-[#3F3026]"> · {c.reason}</span>
                </div>
                <span className="text-[12.5px] font-medium text-[#8B1A2B] tabular-nums">
                  {formatSlotList(c.slotIds)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {history.length === 0 ? (
        <section className="glass-panel rounded-3xl p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#541426]/16 text-[#541426]">
            <History className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-[19px] font-semibold text-[#292329]">
            No disruptions logged yet
          </h2>
          <p className="mt-2 text-[14px] text-[#3F3026] max-w-md mx-auto">
            Try running sequential scenarios—for example, report Patil sir&apos;s leave after 11, then report Lab 2 computers down.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('rescue')}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-6px_rgba(44,10,20,0.5)] hover:opacity-95 transition-all whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            Resolve a Disruption
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {history.map((rec, idx) => (
            <motion.article
              key={rec.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.03 }}
              className="glass-panel rounded-3xl p-6 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {rec.status === 'resolved' ? (
                    <CheckCircle2 className="h-5 w-5 text-[#0B5A3C] shrink-0 mt-0.5" />
                  ) : rec.status === 'no_solution' ? (
                    <AlertTriangle className="h-5 w-5 text-[#8B1A2B] shrink-0 mt-0.5" />
                  ) : (
                    <ShieldCheck className="h-5 w-5 text-[#C69C55] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h3 className="font-display text-[17px] font-semibold text-[#292329]">
                      &ldquo;{rec.rawInput}&rdquo;
                    </h3>
                    <div className="mt-0.5 text-[12.5px] text-[#3F3026] tabular-nums">
                      {rec.status === 'resolved'
                        ? 'Resolved · Conflicts verified'
                        : rec.status === 'no_solution'
                          ? 'No valid solution exists'
                          : 'No classes affected'}
                      {' · '}
                      {new Date(rec.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[13.5px] text-[#372820] leading-relaxed pl-8">{rec.summary}</p>

              {rec.changes.length > 0 && (
                <div className="pl-8 pt-2 border-t border-[#541426]/16 space-y-1.5 text-[13px]">
                  {rec.changes.map((ch) => (
                    <div key={ch.entryId} className="text-[#292329] tabular-nums">
                      <span className="font-semibold">
                        {ch.batch} {ch.subject}:
                      </span>{' '}
                      <span className="text-[#3F3026]">
                        {SLOT_MAP[ch.from.slotId].shortLabel} · {ch.from.faculty} · {ch.from.room}
                      </span>{' '}
                      →{' '}
                      <span className="font-medium text-[#541426]">
                        {SLOT_MAP[ch.to.slotId].shortLabel} · {ch.to.faculty} · {ch.to.room}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {rec.unresolvedIssues.length > 0 && (
                <div className="pl-8 pt-2 border-t border-[#541426]/16 space-y-1 text-[13px] text-[#8B1A2B]">
                  {rec.unresolvedIssues.map((u) => (
                    <div key={u.entryId}>
                      <span className="font-semibold">
                        {u.batch} {u.subject} ({SLOT_MAP[u.slotId].shortLabel}):
                      </span>{' '}
                      {u.reason}
                    </div>
                  ))}
                </div>
              )}
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
