import { motion } from 'framer-motion';
import { Bell, Check, Copy, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SLOT_MAP } from '../data/initialData';
import type { NotificationItem, ViewId } from '../types/schedule';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onCopyText: (text: string, label?: string) => void;
  onNavigate: (view: ViewId) => void;
}

export function NotificationsView({
  notifications,
  onCopyText,
  onNavigate,
}: NotificationsViewProps) {
  const [batchFilter, setBatchFilter] = useState<'all' | 'SY-A' | 'SY-B'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedId) return;
    const t = setTimeout(() => setCopiedId(null), 1800);
    return () => clearTimeout(t);
  }, [copiedId]);

  const filtered = notifications.filter((n) =>
    batchFilter === 'all' ? true : n.batch === batchFilter,
  );

  const handleCopy = (id: string, text: string, label?: string) => {
    onCopyText(text, label ?? 'Announcement copied');
    setCopiedId(id);
  };

  const handleCopyAll = () => {
    const combined = filtered.map((n) => n.message).join('\n\n');
    handleCopy('all', combined, `Copied ${filtered.length} announcements`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="glass-surface rounded-3xl p-6 sm:p-7"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-[26px] font-bold tracking-tight text-[#292329]">
              Student Notifications
            </h1>
            <p className="mt-1 text-[14px] text-[#3F3026]">
              Ready-to-share class announcements generated automatically from every resolved disruption.
            </p>
          </div>
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-primary px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-6px_rgba(44,10,20,0.5)] hover:opacity-95 transition-all whitespace-nowrap shrink-0"
            >
              {copiedId === 'all' ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied all
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy all ({filtered.length})
                </>
              )}
            </button>
          )}
        </div>

        {notifications.length > 0 && (
          <div className="mt-5 flex items-center gap-1 rounded-xl bg-[#541426]/16 border border-[#541426]/15 p-1 w-fit">
            {(['all', 'SY-A', 'SY-B'] as const).map((batch) => (
              <button
                key={batch}
                type="button"
                onClick={() => setBatchFilter(batch)}
                className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium transition-all whitespace-nowrap ${
                  batchFilter === batch
                    ? 'bg-[#FAF7F2] text-[#292329] shadow-sm'
                    : 'text-[#3F3026] hover:text-[#292329]'
                }`}
              >
                {batch === 'all' ? 'All Batches' : batch}
              </button>
            ))}
          </div>
        )}
      </motion.section>

      {notifications.length === 0 ? (
        <section className="glass-panel rounded-3xl p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#541426]/16 text-[#541426]">
            <Bell className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-[19px] font-semibold text-[#292329]">
            No announcements generated yet
          </h2>
          <p className="mt-2 text-[14px] text-[#3F3026] max-w-md mx-auto">
            Resolve a scheduling disruption in AI Rescue to generate clear, ready-to-copy announcements for affected batches.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('rescue')}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-6px_rgba(44,10,20,0.5)] hover:opacity-95 transition-all whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            Go to AI Rescue
          </button>
        </section>
      ) : filtered.length === 0 ? (
        <section className="glass-panel rounded-3xl p-10 text-center text-[14px] text-[#3F3026]">
          No notifications for {batchFilter} yet.
        </section>
      ) : (
        <div className="space-y-4">
          {filtered.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.03 }}
              className="glass-panel rounded-3xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#3F3026]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#541426]">{item.batch}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#292329]">{item.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <span className="tabular-nums">
                  {SLOT_MAP[item.newSlotId].shortLabel} · {item.newFaculty} · {item.newRoom}
                </span>
              </div>

              <p className="text-[15px] leading-relaxed text-[#292329] bg-[#FAF7F2] rounded-2xl p-4 border border-[#541426]/18">
                {item.message}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-[12.5px] text-[#3F3026] tabular-nums">
                  Updated from: {SLOT_MAP[item.oldSlotId].shortLabel} · {item.oldFaculty} ·{' '}
                  {item.oldRoom}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.message)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#541426]/20 bg-[#FAF7F2] px-3.5 py-2 text-[13px] font-medium text-[#292329] hover:border-[#541426] hover:text-[#541426] transition-colors whitespace-nowrap"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0B5A3C]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy announcement
                    </>
                  )}
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
