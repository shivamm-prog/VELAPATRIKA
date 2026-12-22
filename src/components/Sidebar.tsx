import {
  Bell,
  CalendarDays,
  CalendarRange,
  History,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { UserSession } from '../types/auth';
import type { ViewId } from '../types/schedule';

interface SidebarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  notificationCount: number;
  historyCount: number;
  modifiedCount: number;
  activeConstraintsCount: number;
  session: UserSession;
  onLogout: () => void;
  onReset: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: ViewId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'rescue', label: 'AI Rescue', icon: Sparkles },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays },
  { id: 'weekly', label: 'Weekly', icon: CalendarRange },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'history', label: 'History', icon: History },
];

export function BrandMark() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 shadow-[0_6px_16px_-4px_rgba(24,5,11,0.55)] rounded-[10px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="velapatrika-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E5C991" />
          <stop offset="55%" stopColor="#C69C55" />
          <stop offset="100%" stopColor="#9C7534" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#velapatrika-grad)" />
      <rect x="14" y="15" width="36" height="34" rx="7" stroke="#541426" strokeWidth="3.2" strokeOpacity="0.92" />
      <line x1="14" y1="26" x2="50" y2="26" stroke="#541426" strokeWidth="2.8" strokeOpacity="0.72" />
      <line x1="32" y1="26" x2="32" y2="49" stroke="#541426" strokeWidth="2.8" strokeOpacity="0.4" />
      <path d="M32 31.5L36.5 37L32 42.5L27.5 37L32 31.5Z" fill="#541426" />
      <circle cx="23" cy="34.5" r="2.2" fill="#541426" fillOpacity="0.82" />
      <circle cx="41" cy="34.5" r="2.2" fill="#541426" fillOpacity="0.82" />
    </svg>
  );
}

export function Sidebar({
  activeView,
  onSelectView,
  notificationCount,
  historyCount,
  modifiedCount,
  activeConstraintsCount,
  session,
  onLogout,
  onReset,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const getCount = (id: ViewId): number | null => {
    if (id === 'notifications' && notificationCount > 0) return notificationCount;
    if (id === 'history' && historyCount > 0) return historyCount;
    if (id === 'timetable' && modifiedCount > 0) return modifiedCount;
    return null;
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5 text-[#FAF7F2]">
      <div>
        <div className="flex items-start justify-between px-1 pb-7">
          <button
            type="button"
            onClick={() => {
              onSelectView('overview');
              onCloseMobile();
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
                Where Every Schedule Finds Its Order.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-[#FAF7F2]/75 hover:bg-[#E5C991]/15 hover:text-[#FAF7F2] transition-colors"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            const count = getCount(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C991] ${
                  active
                    ? 'bg-gradient-gold text-[#292329] font-semibold shadow-[0_8px_20px_-8px_rgba(24,5,11,0.55)]'
                    : 'text-[#FAF7F2]/85 hover:bg-[#E5C991]/12 hover:text-[#FAF7F2]'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap shrink-0">
                  <Icon
                    className={`h-[18px] w-[18px] transition-colors ${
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

      <div className="border-t border-[#E5C991]/25 pt-4 space-y-2.5">
        <div className="px-2">
          <div className="text-[13.5px] font-semibold text-[#FAF7F2] truncate">
            {session.name}
          </div>
          <div className="text-[11.5px] text-[#FAF7F2]/70 mt-0.5 tabular-nums truncate">
            {session.designation ?? 'Faculty'} · {session.userId}
          </div>
          {activeConstraintsCount > 0 && (
            <div className="text-[11.5px] text-[#E5C991] mt-1 tabular-nums">
              {activeConstraintsCount} active{' '}
              {activeConstraintsCount === 1 ? 'constraint' : 'constraints'}
            </div>
          )}
        </div>

        {(modifiedCount > 0 || historyCount > 0) && (
          <button
            type="button"
            onClick={() => {
              onReset();
              onCloseMobile();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5C991]/35 bg-[#781F35]/60 px-3 py-2 text-[12.5px] font-medium text-[#FAF7F2] hover:bg-[#E5C991]/15 hover:border-[#E5C991]/60 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E5C991]" />
            Reset Demo Data
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            onLogout();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5C991]/25 bg-transparent px-3 py-2 text-[12.5px] font-medium text-[#FAF7F2]/85 hover:bg-[#E5C991]/12 hover:text-[#FAF7F2] hover:border-[#E5C991]/45 transition-colors whitespace-nowrap"
        >
          <LogOut className="h-3.5 w-3.5 text-[#E5C991]" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex lg:w-[252px] lg:shrink-0 lg:flex-col glass-sidebar min-h-screen sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#240810]/65 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-[268px] max-w-[85vw] bg-[#541426] shadow-2xl border-r border-[#E5C991]/30">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
