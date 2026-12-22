import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  EXAMPLE_PROMPTS,
  formatSlotList,
  getFacultyDisplayTitle,
  SLOT_MAP,
} from '../data/initialData';
import type { ParseResult, ResolutionPlan, ResourceConstraint, ViewId } from '../types/schedule';

interface AiRescueViewProps {
  promptValue: string;
  onPromptChange: (val: string) => void;
  isAnalyzing: boolean;
  parseResult: ParseResult | null;
  activePlan: ResolutionPlan | null;
  appliedPlanSummary: string | null;
  existingConstraints: ResourceConstraint[];
  onAnalyze: (prompt: string) => void;
  onApplyPlan: () => void;
  onLogNoSolution: () => void;
  onDiscardPlan: () => void;
  onCopyText: (text: string, label?: string) => void;
  onNavigate: (view: ViewId) => void;
}

export function AiRescueView({
  promptValue,
  onPromptChange,
  isAnalyzing,
  parseResult,
  activePlan,
  appliedPlanSummary,
  existingConstraints,
  onAnalyze,
  onApplyPlan,
  onLogNoSolution,
  onDiscardPlan,
  onCopyText,
  onNavigate,
}: AiRescueViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedId) return;
    const t = setTimeout(() => setCopiedId(null), 1800);
    return () => clearTimeout(t);
  }, [copiedId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze(promptValue);
  };

  const handleCopy = (id: string, text: string) => {
    onCopyText(text, 'Announcement copied to clipboard');
    setCopiedId(id);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Main Natural Language Input Surface */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="glass-surface relative overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-br from-[#541426]/22 via-[#FAF7F2]/25 to-[#E5C991]/28 blur-3xl"
        />

        <div className="relative">
          <p className="text-[13px] font-medium text-[#541426]">
            AI Rescue Assistant
            {existingConstraints.length > 0 && (
              <span className="text-[#3F3026]">
                {' '}
                · Building on {existingConstraints.length} active{' '}
                {existingConstraints.length === 1 ? 'constraint' : 'constraints'}
              </span>
            )}
          </p>
          <h1 className="mt-1.5 font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[#292329] leading-tight [text-wrap:balance]">
            What&apos;s disrupting your{' '}
            <span className="font-accent font-normal text-gradient-primary text-[1.12em]">
              schedule?
            </span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#3F3026] max-w-2xl">
            Write the issue naturally—faculty leave, room outage, or broken lab systems.
            VELAPATRIKA checks real availability, prevents conflicts, and drafts announcements.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="rounded-2xl border border-[#8E6A2E]/35 bg-[#FAF7F2] p-3 shadow-sm focus-within:border-[#541426] focus-within:ring-4 focus-within:ring-[#541426]/15 transition-all">
              <textarea
                rows={3}
                value={promptValue}
                onChange={(e) => onPromptChange(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    onAnalyze(promptValue);
                  }
                }}
                placeholder="Describe the problem in your own words..."
                aria-label="Describe the scheduling disruption"
                className="w-full resize-none bg-transparent px-2 py-1 text-[15.5px] text-[#292329] placeholder:text-[#6B5A50] focus:outline-none leading-relaxed"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8DEC8]">
                <span className="text-[12px] text-[#6B5A50] px-2">
                  Press Ctrl + Enter or click Resolve Disruption
                </span>
                <button
                  type="submit"
                  disabled={isAnalyzing || !promptValue.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-primary px-5 py-2.5 text-[14px] font-semibold text-white shadow-[0_10px_22px_-8px_rgba(44,10,20,0.55)] hover:opacity-95 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing Schedule...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Resolve Disruption
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12.5px] font-medium text-[#3F3026] mr-1">Examples:</span>
              {EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example.label}
                  type="button"
                  onClick={() => {
                    onPromptChange(example.prompt);
                    onAnalyze(example.prompt);
                  }}
                  className="rounded-lg border border-[#8E6A2E]/35 bg-[#FAF7F2] px-3 py-1.5 text-[12.5px] font-medium text-[#372820] hover:border-[#541426] hover:bg-[#FAF7F2] hover:text-[#541426] transition-colors whitespace-nowrap"
                >
                  {example.prompt}
                </button>
              ))}
            </div>
          </form>
        </div>
      </motion.section>

      {/* Active sequential constraints note */}
      {existingConstraints.length > 0 && !activePlan && !isAnalyzing && (
        <div className="glass-panel rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
          <div className="text-[#372820]">
            <span className="font-semibold text-[#292329]">Preserved constraints:</span>{' '}
            {existingConstraints
              .map((c) => `${c.resourceName} (${formatSlotList(c.slotIds)})`)
              .join(' · ')}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('timetable')}
            className="font-medium text-[#541426] hover:underline whitespace-nowrap"
          >
            Inspect current timetable
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      <AnimatePresence mode="wait">
        {isAnalyzing && (
          <motion.section
            key="loading"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="glass-panel rounded-3xl p-8 space-y-5"
          >
            <div className="flex items-center gap-3 text-[14.5px] font-medium text-[#292329]">
              <Loader2 className="h-5 w-5 animate-spin text-[#541426]" />
              Parsing disruption, scanning available faculty &amp; rooms, and validating conflicts...
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="h-20 rounded-2xl bg-[#541426]/18 animate-pulse" />
              <div className="h-20 rounded-2xl bg-[#541426]/18 animate-pulse" />
              <div className="h-20 rounded-2xl bg-[#541426]/18 animate-pulse" />
            </div>
          </motion.section>
        )}

        {/* Applied Success State */}
        {!isAnalyzing && appliedPlanSummary && !activePlan && (
          <motion.section
            key="applied"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-surface rounded-3xl p-6 sm:p-7 border border-[#0B5A3C]/35"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="rounded-xl bg-[#FAF7F2]/80 p-2.5 text-[#0B5A3C] shrink-0">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-[19px] font-semibold text-[#292329]">
                    Timetable Updated Successfully
                  </h2>
                  <p className="mt-1 text-[14px] text-[#372820]">{appliedPlanSummary}</p>
                  <p className="mt-1 text-[12.5px] text-[#3F3026]">
                    Enter another disruption above to test sequential recovery on the updated timetable.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('timetable')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-4 py-2 text-[13px] font-medium text-[#292329] hover:border-[#541426] hover:text-[#541426] transition-colors whitespace-nowrap"
                >
                  <CalendarDays className="h-4 w-4" />
                  View Timetable
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('notifications')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#541426] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3B0E1A] transition-colors whitespace-nowrap"
                >
                  <Bell className="h-4 w-4" />
                  Notifications
                </button>
              </div>
            </div>
          </motion.section>
        )}

        {/* Ambiguous / Clarification State */}
        {!isAnalyzing &&
          parseResult &&
          (parseResult.status === 'ambiguous' || parseResult.status === 'unrecognized') &&
          !activePlan && (
            <motion.section
              key="clarify"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="glass-surface rounded-3xl p-6 sm:p-7 border border-[#6D4707]/40"
            >
              <div className="flex items-start gap-3.5">
                <div className="rounded-xl bg-[#FAF7F2]/80 p-2.5 text-[#5C3D0A] shrink-0">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h2 className="font-display text-[19px] font-semibold text-[#292329]">
                    Quick clarification needed
                  </h2>
                  <p className="mt-1.5 text-[14.5px] text-[#372820] leading-relaxed">
                    {parseResult.clarificationQuestion ?? parseResult.errorMessage}
                  </p>
                  {parseResult.clarificationOptions &&
                    parseResult.clarificationOptions.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {parseResult.clarificationOptions.map((opt) => (
                          <button
                            key={opt.prompt}
                            type="button"
                            onClick={() => {
                              onPromptChange(opt.prompt);
                              onAnalyze(opt.prompt);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-4 py-2 text-[13px] font-medium text-[#292329] hover:border-[#541426] hover:text-[#541426] transition-colors whitespace-nowrap"
                          >
                            {opt.label}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            </motion.section>
          )}

        {/* Impact Analysis & Resolution Plan */}
        {!isAnalyzing && activePlan && (
          <motion.div
            key="plan"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {/* Status header & Impact Analysis */}
            <section className="glass-surface rounded-3xl p-6 sm:p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#541426]/18">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`rounded-xl p-2.5 shrink-0 ${
                      activePlan.status === 'resolved'
                        ? 'bg-[#FAF7F2]/80 text-[#0B5A3C]'
                        : activePlan.status === 'no_solution'
                          ? 'bg-[#FAF7F2]/80 text-[#8B1A2B]'
                          : 'bg-[#FAF7F2]/75 text-[#C69C55]'
                    }`}
                  >
                    {activePlan.status === 'resolved' ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : activePlan.status === 'no_solution' ? (
                      <AlertTriangle className="h-5 w-5" />
                    ) : (
                      <ShieldCheck className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <h2 className="font-display text-[21px] font-bold text-[#292329]">
                      {activePlan.status === 'resolved'
                        ? 'Impact Analysis & Replacement Plan'
                        : activePlan.status === 'no_solution'
                          ? 'No Valid Solution Exists'
                          : 'No Classes Impacted'}
                    </h2>
                    <p className="mt-1 text-[14px] text-[#372820] leading-relaxed">
                      {activePlan.summary}
                    </p>
                  </div>
                </div>

                {activePlan.status === 'resolved' && (
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={onDiscardPlan}
                      className="rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-4 py-2.5 text-[13.5px] font-medium text-[#372820] hover:bg-[#FAF7F2]/92 transition-colors whitespace-nowrap"
                    >
                      Discard
                    </button>
                    <button
                      type="button"
                      onClick={onApplyPlan}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(44,10,20,0.5)] hover:opacity-95 transition-all whitespace-nowrap"
                    >
                      <Check className="h-4 w-4" />
                      Apply to Timetable
                    </button>
                  </div>
                )}

                {activePlan.status === 'no_solution' && (
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={onDiscardPlan}
                      className="rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-4 py-2.5 text-[13.5px] font-medium text-[#372820] hover:bg-[#FAF7F2]/92 transition-colors whitespace-nowrap"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={onLogNoSolution}
                      className="rounded-xl bg-[#C63D4F] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap"
                    >
                      Log Incident
                    </button>
                  </div>
                )}

                {activePlan.status === 'no_impact' && (
                  <button
                    type="button"
                    onClick={onApplyPlan}
                    className="rounded-xl bg-[#541426] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#3B0E1A] transition-colors whitespace-nowrap shrink-0"
                  >
                    Record Constraint
                  </button>
                )}
              </div>

              {/* Parsed Disruption Impact Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="text-[12px] font-medium text-[#3F3026]">
                    Unavailable resource
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {activePlan.parsedItems.map((item, i) => (
                      <div key={i} className="text-[15px] font-semibold text-[#292329]">
                        {item.resourceType === 'faculty'
                          ? getFacultyDisplayTitle(item.resourceName)
                          : item.resourceName}
                        <span className="block text-[12.5px] font-normal text-[#3F3026]">
                          {item.reason}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[12px] font-medium text-[#3F3026]">
                    Affected time window
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {activePlan.parsedItems.map((item, i) => (
                      <div
                        key={i}
                        className="text-[15px] font-semibold text-[#292329] tabular-nums"
                      >
                        {item.displayTimeLabel}
                        <span className="block text-[12.5px] font-normal text-[#3F3026]">
                          {item.slotIds.map((s) => SLOT_MAP[s].shortLabel).join(', ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[12px] font-medium text-[#3F3026]">
                    Affected classes
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {activePlan.affectedEntries.length === 0 ? (
                      <div className="text-[14px] text-[#3F3026]">None scheduled in this window</div>
                    ) : (
                      activePlan.affectedEntries.map((entry) => (
                        <div key={entry.id} className="text-[14.5px] font-semibold text-[#292329]">
                          {entry.batch} · {entry.subject}
                          <span className="block text-[12.5px] font-normal text-[#3F3026] tabular-nums">
                            {SLOT_MAP[entry.slotId].shortLabel} · {entry.faculty} · {entry.room}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Resolved Proposed Changes */}
            {activePlan.status === 'resolved' &&
              activePlan.proposedChanges.map((change) => (
                <section key={change.entryId} className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#541426]/18">
                    <div>
                      <div className="text-[12.5px] font-medium text-[#541426]">
                        Proposed Replacement · {change.sessionType === 'lab' ? 'Lab Session' : 'Lecture'}
                      </div>
                      <h3 className="font-display text-[20px] font-bold text-[#292329] mt-0.5">
                        {change.batch} — {change.subject}
                      </h3>
                    </div>
                    <span className="text-[13px] font-medium text-[#0B5A3C]">
                      Verified conflict-free
                    </span>
                  </div>

                  {/* Before -> After horizontal comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
                    <div className="md:col-span-5 rounded-2xl bg-[#FAF7F2]/92 p-4 space-y-2 border border-[#541426]/18">
                      <div className="text-[12px] font-medium text-[#3F3026]">Original Assignment</div>
                      <div className="grid grid-cols-3 gap-3 text-[13.5px]">
                        <div>
                          <div className="text-[11.5px] text-[#3F3026]">Time</div>
                          <div className="font-semibold text-[#292329] tabular-nums">
                            {SLOT_MAP[change.from.slotId].shortLabel}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11.5px] text-[#3F3026]">Faculty</div>
                          <div className="font-semibold text-[#292329]">{change.from.faculty}</div>
                        </div>
                        <div>
                          <div className="text-[11.5px] text-[#3F3026]">Room</div>
                          <div className="font-semibold text-[#292329]">{change.from.room}</div>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-1 flex justify-center text-[#541426]">
                      <ArrowRight className="h-5 w-5 rotate-90 md:rotate-0" />
                    </div>

                    <div className="md:col-span-5 rounded-2xl bg-[#F5E8EC]/80 p-4 space-y-2 border border-[#781F35]/25">
                      <div className="text-[12px] font-medium text-[#541426]">New Assignment</div>
                      <div className="grid grid-cols-3 gap-3 text-[13.5px]">
                        <div>
                          <div className="text-[11.5px] text-[#3F3026]">Time</div>
                          <div
                            className={`font-semibold tabular-nums ${
                              change.changedFields.includes('time')
                                ? 'text-[#541426]'
                                : 'text-[#292329]'
                            }`}
                          >
                            {SLOT_MAP[change.to.slotId].shortLabel}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11.5px] text-[#3F3026]">Faculty</div>
                          <div
                            className={`font-semibold ${
                              change.changedFields.includes('faculty')
                                ? 'text-[#541426]'
                                : 'text-[#292329]'
                            }`}
                          >
                            {change.to.faculty}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11.5px] text-[#3F3026]">Room</div>
                          <div
                            className={`font-semibold ${
                              change.changedFields.includes('room')
                                ? 'text-[#541426]'
                                : 'text-[#292329]'
                            }`}
                          >
                            {change.to.room}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Selection explanation */}
                  <div className="text-[14px] leading-relaxed text-[#292329]">
                    <span className="font-semibold text-[#292329]">Why this replacement:</span>{' '}
                    {change.reason}
                  </div>

                  {/* Evaluated resources table */}
                  {change.availableAlternatives.length > 0 && (
                    <div className="pt-2 border-t border-[#541426]/16">
                      <div className="text-[12.5px] font-medium text-[#3F3026] mb-2.5">
                        Evaluated replacement options
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {change.availableAlternatives.map((alt, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-2.5 text-[13px] py-1.5"
                          >
                            {alt.suitable ? (
                              <CheckCircle2 className="h-4 w-4 text-[#0B5A3C] shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="h-4 w-4 text-[#8B1A2B]/80 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <div className="font-medium text-[#292329]">{alt.label}</div>
                              <div className="text-[12px] text-[#3F3026]">{alt.reason}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Generated Student Notification preview */}
                  <div className="pt-4 border-t border-[#541426]/16 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium text-[#3F3026]">
                        Student announcement preview
                      </div>
                      <p className="mt-1 text-[14px] text-[#292329] leading-relaxed">
                        &ldquo;{change.notificationText}&rdquo;
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(change.entryId, change.notificationText)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-3.5 py-2 text-[13px] font-medium text-[#292329] hover:border-[#541426] hover:text-[#541426] transition-colors whitespace-nowrap shrink-0"
                    >
                      {copiedId === change.entryId ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#0B5A3C]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy text
                        </>
                      )}
                    </button>
                  </div>
                </section>
              ))}

            {/* Deterministic Validation Summary */}
            {activePlan.status === 'resolved' && (
              <section className="glass-panel rounded-3xl p-6">
                <div className="flex items-center gap-2.5 text-[15px] font-display font-semibold text-[#292329]">
                  <ShieldCheck className="h-5 w-5 text-[#0B5A3C]" />
                  Independent Conflict Validation Passed
                </div>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-[13px]">
                  {[
                    ['No teacher clash', activePlan.validation.checks.facultyUnique],
                    ['No class clash', activePlan.validation.checks.batchUnique],
                    ['No room clash', activePlan.validation.checks.roomUnique],
                    ['Lab-only rule', activePlan.validation.checks.labIntegrity],
                    ['Constraints respected', activePlan.validation.checks.constraintCompliance],
                  ].map(([label, ok]) => (
                    <div key={String(label)} className="flex items-center gap-2 text-[#292329]">
                      {ok ? (
                        <CheckCircle2 className="h-4 w-4 text-[#0B5A3C] shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[#8B1A2B] shrink-0" />
                      )}
                      <span className="whitespace-nowrap">{label}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Unresolved / No Solution Details */}
            {activePlan.status === 'no_solution' &&
              activePlan.unresolvedIssues.map((issue) => (
                <section
                  key={issue.entryId}
                  className="glass-surface rounded-3xl p-6 sm:p-7 border border-[#8B1A2B]/40 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#541426]/18">
                    <div>
                      <div className="text-[12.5px] font-medium text-[#8B1A2B]">
                        Unable to reschedule · Honest fallback
                      </div>
                      <h3 className="font-display text-[20px] font-bold text-[#292329] mt-0.5">
                        {issue.batch} — {issue.subject} ({SLOT_MAP[issue.slotId].shortLabel})
                      </h3>
                    </div>
                    <div className="text-[13px] text-[#3F3026] tabular-nums">
                      {issue.faculty} · {issue.room}
                    </div>
                  </div>
                  <p className="text-[14px] text-[#292329] leading-relaxed">{issue.reason}</p>
                  {issue.checkedCandidates.length > 0 && (
                    <div className="pt-3 border-t border-[#541426]/16">
                      <div className="text-[12.5px] font-medium text-[#3F3026] mb-2">
                        Why no replacement could be assigned
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {issue.checkedCandidates.map((cand, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 text-[13px]">
                            <XCircle className="h-4 w-4 text-[#8B1A2B] shrink-0 mt-0.5" />
                            <div>
                              <div className="font-medium text-[#292329]">{cand.label}</div>
                              <div className="text-[12px] text-[#3F3026]">{cand.reason}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
