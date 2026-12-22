import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AiRescueView } from './components/AiRescueView';
import { HistoryView } from './components/HistoryView';
import { LoginView } from './components/LoginView';
import { NotificationsView } from './components/NotificationsView';
import { OverviewView } from './components/OverviewView';
import { Sidebar } from './components/Sidebar';
import { SplashScreen } from './components/SplashScreen';
import { StudentDashboard } from './components/StudentDashboard';
import { TimetableView } from './components/TimetableView';
import { Toast, type ToastMessage } from './components/Toast';
import { WeeklyTimetableView } from './components/WeeklyTimetableView';
import { createInitialAppState } from './data/initialData';
import { parseDisruptionInput } from './engine/parser';
import { getResourceAvailabilityMatrix, resolveDisruption } from './engine/scheduler';
import { validateSchedule } from './engine/validator';
import {
  assertPermission,
  buildFacultyHash,
  buildStudentHash,
  getStoredSession,
  logout as clearStoredSession,
  resolveAuthorizedRoute,
  SESSION_STORAGE_KEY,
} from './services/authService';
import type { FacultyViewId, StudentViewId, UserSession } from './types/auth';
import type {
  AppState,
  DisruptionRecord,
  NotificationItem,
  ParseResult,
  ResolutionPlan,
  ViewId,
} from './types/schedule';
import { exportTimetableSummaryPdf } from './utils/exportPdf';

const STORAGE_KEY = 'velapatrika_state_v1';

const VIEW_TITLES: Record<ViewId, string> = {
  overview: 'Overview',
  rescue: 'AI Rescue Assistant',
  timetable: 'Timetable',
  weekly: 'Weekly Timetable',
  notifications: 'Student Notifications',
  history: 'Disruption History',
};

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as AppState;
    if (
      Array.isArray(parsed.currentTimetable) &&
      Array.isArray(parsed.originalTimetable) &&
      Array.isArray(parsed.constraints) &&
      Array.isArray(parsed.history) &&
      Array.isArray(parsed.notifications)
    ) {
      return parsed;
    }
    return createInitialAppState();
  } catch {
    return createInitialAppState();
  }
}

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadInitialState());
  const [showSplash, setShowSplash] = useState(true);
  const [session, setSession] = useState<UserSession | null>(() => getStoredSession());
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  // Separate route states for Faculty & Student portals, enforced via RBAC route guard
  const [activeView, setActiveView] = useState<FacultyViewId>('overview');
  const [studentView, setStudentView] = useState<StudentViewId>('today');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // AI Rescue interactive workflow state (Faculty only)
  const [promptValue, setPromptValue] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [activePlan, setActivePlan] = useState<ResolutionPlan | null>(null);
  const [appliedPlanSummary, setAppliedPlanSummary] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const timerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((tone: ToastMessage['tone'], text: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: `t-${Date.now()}`, tone, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  // Apply authorized route guard on initial load and hash changes (protects direct URL access)
  const syncFromHash = useCallback(
    (currentSession: UserSession | null) => {
      const resolution = resolveAuthorizedRoute(currentSession, window.location.hash);
      setActiveView(resolution.facultyView);
      setStudentView(resolution.studentView);

      if (window.location.hash !== resolution.canonicalHash) {
        window.history.replaceState(null, '', resolution.canonicalHash);
      }

      if (resolution.deniedReason) {
        if (!currentSession) {
          setAuthNotice(resolution.deniedReason);
        } else {
          showToast('error', resolution.deniedReason);
        }
      }
    },
    [showToast],
  );

  useEffect(() => {
    syncFromHash(session);
  }, [session, syncFromHash]);

  useEffect(() => {
    const onHashChange = () => syncFromHash(session);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [session, syncFromHash]);

  // Persist central timetable data to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // Ignore quota or storage restriction errors silently
    }
  }, [appState]);

  // Real-time cross-tab synchronization so Student accounts immediately receive Faculty updates
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const updated = JSON.parse(event.newValue) as AppState;
          if (Array.isArray(updated.currentTimetable)) {
            setAppState(updated);
            if (session?.role === 'STUDENT') {
              showToast('info', 'Your timetable has been updated with the latest schedule changes.');
            }
          }
        } catch {
          // Ignore malformed external storage payloads
        }
      }
      if (event.key === SESSION_STORAGE_KEY) {
        setSession(getStoredSession());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [session?.role, showToast]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const navigateFaculty = useCallback(
    (view: FacultyViewId) => {
      try {
        if (view === 'rescue') {
          assertPermission(session, 'manage:disruptions');
        } else if (view === 'history') {
          assertPermission(session, 'view:history');
        } else {
          assertPermission(session, 'view:today_timetable');
        }
        setActiveView(view);
        const nextHash = buildFacultyHash(view);
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, '', nextHash);
        }
      } catch {
        showToast('error', 'Access restricted: insufficient permissions for this section.');
      }
    },
    [session, showToast],
  );

  const navigateStudent = useCallback(
    (view: StudentViewId) => {
      setStudentView(view);
      const nextHash = buildStudentHash(view);
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
    },
    [],
  );

  const handleLoginSuccess = useCallback(
    (nextSession: UserSession) => {
      setSession(nextSession);
      setAuthNotice(null);
      if (nextSession.role === 'STUDENT') {
        setStudentView('today');
        window.history.replaceState(null, '', buildStudentHash('today'));
        showToast('success', `Welcome, ${nextSession.name}.`);
      } else {
        setActiveView('overview');
        window.history.replaceState(null, '', buildFacultyHash('overview'));
        showToast('success', `Welcome back, ${nextSession.name}.`);
      }
    },
    [showToast],
  );

  const handleLogout = useCallback(() => {
    clearStoredSession();
    setSession(null);
    setActivePlan(null);
    setParseResult(null);
    setAppliedPlanSummary(null);
    setPromptValue('');
    setMobileMenuOpen(false);
    setAuthNotice(null);
    window.history.replaceState(null, '', '#/login');
    showToast('info', 'You have been signed out.');
  }, [showToast]);

  const validation = useMemo(
    () => validateSchedule(appState.currentTimetable, appState.constraints),
    [appState.currentTimetable, appState.constraints],
  );

  const availability = useMemo(
    () => getResourceAvailabilityMatrix(appState.currentTimetable, appState.constraints),
    [appState.currentTimetable, appState.constraints],
  );

  const modifiedCount = useMemo(
    () => appState.currentTimetable.filter((e) => e.modified).length,
    [appState.currentTimetable],
  );

  // RBAC-guarded Faculty operational handlers
  const handleAnalyze = useCallback(
    (rawPrompt: string) => {
      try {
        assertPermission(session, 'manage:disruptions');
      } catch {
        showToast('error', 'Access denied: only Faculty accounts can initiate disruption resolution.');
        return;
      }

      const trimmed = rawPrompt.trim();
      if (!trimmed) {
        showToast('error', 'Please describe the disruption first.');
        return;
      }

      if (timerRef.current) window.clearTimeout(timerRef.current);

      setActivePlan(null);
      setAppliedPlanSummary(null);
      setParseResult(null);
      setIsAnalyzing(true);

      timerRef.current = window.setTimeout(() => {
        const parsed = parseDisruptionInput(trimmed);
        setParseResult(parsed);

        if (parsed.status === 'parsed') {
          const plan = resolveDisruption(
            appState.currentTimetable,
            appState.constraints,
            trimmed,
            parsed.items,
          );
          setActivePlan(plan);
        }

        setIsAnalyzing(false);
      }, 360);
    },
    [session, appState.currentTimetable, appState.constraints, showToast],
  );

  const handleQuickRescue = useCallback(
    (prompt: string) => {
      try {
        assertPermission(session, 'manage:disruptions');
      } catch {
        showToast('error', 'Access denied: only Faculty accounts can initiate disruption resolution.');
        return;
      }
      setPromptValue(prompt);
      navigateFaculty('rescue');
      handleAnalyze(prompt);
    },
    [session, navigateFaculty, handleAnalyze, showToast],
  );

  const handleApplyPlan = useCallback(() => {
    try {
      assertPermission(session, 'manage:timetable');
    } catch {
      showToast('error', 'Access denied: only Faculty accounts can update the timetable.');
      return;
    }
    if (!activePlan) return;

    const disruptionId = `dis-${Date.now()}`;
    const createdAt = new Date().toISOString();

    const newNotifications: NotificationItem[] = activePlan.proposedChanges.map((ch, idx) => ({
      id: `not-${Date.now()}-${idx}`,
      disruptionId,
      createdAt,
      batch: ch.batch,
      subject: ch.subject,
      sessionType: ch.sessionType,
      oldSlotId: ch.from.slotId,
      newSlotId: ch.to.slotId,
      oldFaculty: ch.from.faculty,
      newFaculty: ch.to.faculty,
      oldRoom: ch.from.room,
      newRoom: ch.to.room,
      message: ch.notificationText,
    }));

    const record: DisruptionRecord = {
      id: disruptionId,
      createdAt,
      rawInput: activePlan.rawInput,
      status: activePlan.status,
      parsedItems: activePlan.parsedItems,
      summary: activePlan.summary,
      affectedCount: activePlan.affectedEntries.length,
      changes: activePlan.proposedChanges,
      unresolvedIssues: activePlan.unresolvedIssues,
      validationPassed: activePlan.validation.isValid,
    };

    const nextConstraints = activePlan.nextConstraints.map((c) =>
      c.disruptionId ? c : { ...c, disruptionId },
    );

    const nextSchedule = activePlan.nextSchedule.map((entry) => {
      const changed = activePlan.proposedChanges.some((c) => c.entryId === entry.id);
      return changed ? { ...entry, lastModifiedByDisruptionId: disruptionId } : entry;
    });

    setAppState((prev) => ({
      ...prev,
      currentTimetable: nextSchedule,
      constraints: nextConstraints,
      history: [record, ...prev.history],
      notifications: [...newNotifications, ...prev.notifications],
    }));

    setAppliedPlanSummary(activePlan.summary);
    setActivePlan(null);
    setParseResult(null);
    setPromptValue('');

    showToast(
      'success',
      activePlan.status === 'resolved'
        ? `Updated ${activePlan.proposedChanges.length} ${
            activePlan.proposedChanges.length === 1 ? 'class' : 'classes'
          } & synced to student accounts.`
        : 'Constraint recorded. No existing classes were affected.',
    );
  }, [session, activePlan, showToast]);

  const handleLogNoSolution = useCallback(() => {
    try {
      assertPermission(session, 'manage:disruptions');
    } catch {
      showToast('error', 'Access denied: insufficient permissions.');
      return;
    }
    if (!activePlan) return;
    const record: DisruptionRecord = {
      id: `dis-${Date.now()}`,
      createdAt: new Date().toISOString(),
      rawInput: activePlan.rawInput,
      status: 'no_solution',
      parsedItems: activePlan.parsedItems,
      summary: activePlan.summary,
      affectedCount: activePlan.affectedEntries.length,
      changes: [],
      unresolvedIssues: activePlan.unresolvedIssues,
      validationPassed: activePlan.validation.isValid,
    };

    setAppState((prev) => ({
      ...prev,
      history: [record, ...prev.history],
    }));

    setActivePlan(null);
    setParseResult(null);
    showToast('info', 'Unresolved incident logged to History. Original timetable kept safe.');
  }, [session, activePlan, showToast]);

  const handleDiscardPlan = useCallback(() => {
    setActivePlan(null);
    setParseResult(null);
  }, []);

  const handleReset = useCallback(() => {
    try {
      assertPermission(session, 'manage:timetable');
    } catch {
      showToast('error', 'Access denied: only Faculty accounts can reset the timetable.');
      return;
    }
    const fresh = createInitialAppState();
    setAppState(fresh);
    setActivePlan(null);
    setParseResult(null);
    setAppliedPlanSummary(null);
    setPromptValue('');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
    showToast('info', 'Schedule reset to its original state across all portals.');
  }, [session, showToast]);

  const handleExportPdf = useCallback(
    (batchFilter: 'all' | 'SY-A' | 'SY-B' = 'all') => {
      try {
        assertPermission(session, 'export:pdf');
        const filename = exportTimetableSummaryPdf({
          currentTimetable: appState.currentTimetable,
          originalTimetable: appState.originalTimetable,
          constraints: appState.constraints,
          validation,
          notifications: appState.notifications,
          batchFilter,
        });
        showToast('success', `Downloaded ${filename}`);
      } catch {
        showToast('error', 'Failed to generate PDF summary. Please try again.');
      }
    },
    [session, appState, validation, showToast],
  );

  const handleCopyText = useCallback(
    async (text: string, label?: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast('success', label ?? 'Copied to clipboard');
      } catch {
        try {
          const el = document.createElement('textarea');
          el.value = text;
          el.setAttribute('readonly', '');
          el.style.position = 'fixed';
          el.style.opacity = '0';
          document.body.appendChild(el);
          el.select();
          document.execCommand('copy');
          document.body.removeChild(el);
          showToast('success', label ?? 'Copied to clipboard');
        } catch {
          showToast('error', 'Could not copy automatically. Please select and copy manually.');
        }
      }
    },
    [showToast],
  );

  // Unauthenticated gate -> Login screen (with splash overlay on fresh launch)
  if (!session) {
    return (
      <>
        <LoginView onSuccess={handleLoginSuccess} notice={authNotice} />
        <AnimatePresence>
          {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
        </AnimatePresence>
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  // Student Role -> Read-Only Portal sharing the EXACT same live timetable & notifications
  if (session.role === 'STUDENT') {
    return (
      <>
        <StudentDashboard
          session={session}
          activeView={studentView}
          onSelectView={navigateStudent}
          currentTimetable={appState.currentTimetable}
          notifications={appState.notifications}
          onCopyText={handleCopyText}
          onExportPdf={handleExportPdf}
          onLogout={handleLogout}
        />
        <AnimatePresence>
          {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
        </AnimatePresence>
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  // Faculty Role -> Full VELAPATRIKA Operational Workspace
  return (
    <div className="min-h-screen app-mesh flex">
      <Sidebar
        activeView={activeView}
        onSelectView={navigateFaculty}
        notificationCount={appState.notifications.length}
        historyCount={appState.history.length}
        modifiedCount={modifiedCount}
        activeConstraintsCount={appState.constraints.length}
        session={session}
        onLogout={handleLogout}
        onReset={handleReset}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E5C991]/25 bg-[#541426]/82 backdrop-blur-xl px-5 sm:px-8 h-16">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg p-2 text-[#FAF7F2]/85 hover:bg-[#E5C991]/15 hover:text-[#FAF7F2] transition-colors"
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
                {VIEW_TITLES[activeView]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateFaculty('rescue')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeView === 'rescue'
                ? 'bg-[#781F35] text-[#E5C991] border border-[#E5C991]/55'
                : 'bg-gradient-gold text-[#292329] shadow-[0_6px_18px_-6px_rgba(24,5,11,0.55)] hover:opacity-95'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Rescue
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1320px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeView === 'overview' && (
                <OverviewView
                  currentTimetable={appState.currentTimetable}
                  constraints={appState.constraints}
                  history={appState.history}
                  validation={validation}
                  availability={availability}
                  onNavigate={navigateFaculty}
                  onQuickRescue={handleQuickRescue}
                  onExportPdf={() => handleExportPdf('all')}
                />
              )}

              {activeView === 'rescue' && (
                <AiRescueView
                  promptValue={promptValue}
                  onPromptChange={setPromptValue}
                  isAnalyzing={isAnalyzing}
                  parseResult={parseResult}
                  activePlan={activePlan}
                  appliedPlanSummary={appliedPlanSummary}
                  existingConstraints={appState.constraints}
                  onAnalyze={handleAnalyze}
                  onApplyPlan={handleApplyPlan}
                  onLogNoSolution={handleLogNoSolution}
                  onDiscardPlan={handleDiscardPlan}
                  onCopyText={handleCopyText}
                  onNavigate={navigateFaculty}
                />
              )}

              {activeView === 'timetable' && (
                <TimetableView
                  originalTimetable={appState.originalTimetable}
                  currentTimetable={appState.currentTimetable}
                  validation={validation}
                  availability={availability}
                  onReset={handleReset}
                  onExportPdf={handleExportPdf}
                />
              )}

              {activeView === 'weekly' && (
                <WeeklyTimetableView currentTodayTimetable={appState.currentTimetable} />
              )}

              {activeView === 'notifications' && (
                <NotificationsView
                  notifications={appState.notifications}
                  onCopyText={handleCopyText}
                  onNavigate={navigateFaculty}
                />
              )}

              {activeView === 'history' && (
                <HistoryView
                  history={appState.history}
                  constraints={appState.constraints}
                  onReset={handleReset}
                  onNavigate={navigateFaculty}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      </AnimatePresence>
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
