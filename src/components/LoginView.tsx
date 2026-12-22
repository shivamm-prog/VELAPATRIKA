import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import {
  DEMO_HINT_ACCOUNTS,
  login,
  requestPasswordReset,
} from '../services/authService';
import type { UserRole, UserSession } from '../types/auth';
import { BrandMark } from './Sidebar';

interface LoginViewProps {
  onSuccess: (session: UserSession) => void;
  notice?: string | null;
}

export function LoginView({ onSuccess, notice }: LoginViewProps) {
  const [role, setRole] = useState<UserRole>('FACULTY');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [forgotMode, setForgotMode] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetFeedback, setResetFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole);
    setError(null);
    setResetFeedback(null);
    setForgotMode(false);
  };

  const handleFillDemo = (email: string, demoPassword: string) => {
    setIdentifier(email);
    setPassword(demoPassword);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await login({ role, identifier, password });
      if (!result.ok || !result.data) {
        setError(result.error ?? 'Unable to sign in. Please verify your credentials.');
        return;
      }
      onSuccess(result.data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetFeedback(null);
    setIsResetting(true);
    try {
      const result = await requestPasswordReset(role, resetIdentifier);
      if (!result.ok || !result.data) {
        setResetFeedback({
          tone: 'error',
          text: result.error ?? 'Could not process password reset request.',
        });
      } else {
        setResetFeedback({ tone: 'success', text: result.data });
      }
    } finally {
      setIsResetting(false);
    }
  };

  const demoList = DEMO_HINT_ACCOUNTS[role];

  return (
    <div className="min-h-screen app-mesh flex flex-col justify-center px-5 py-10 sm:px-8 relative overflow-hidden">
      {/* Subtle royal ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 -left-24 h-96 w-96 rounded-full bg-[#541426]/65 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-32 -right-24 h-96 w-96 rounded-full bg-[#C69C55]/20 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Brand Story Column (Warm Ivory on Royal Burgundy) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="flex items-center gap-3.5">
            <BrandMark />
            <div>
              <div className="font-display text-[22px] font-bold tracking-[0.09em] text-[#FAF7F2] leading-tight">
                VELAPATRIKA
              </div>
              <div
                className="text-[14.5px] font-medium text-[#E5C991] leading-snug"
                style={{ fontFamily: 'var(--font-devanagari)' }}
                lang="mr"
              >
                वेळापत्रिका
              </div>
            </div>
          </div>

          <h1 className="font-display text-[34px] sm:text-[42px] font-bold tracking-tight text-[#FAF7F2] leading-[1.1] [text-wrap:balance]">
            Where Every Schedule{' '}
            <span className="font-accent font-normal text-gradient-gold text-[1.12em]">
              Finds Its Order.
            </span>
          </h1>

          <p className="text-[15.5px] leading-relaxed text-[#FAF7F2]/80 max-w-lg">
            One synchronized academic timetable platform. Faculty manage disruptions and
            verify conflict-free changes in seconds; students receive the updated schedule
            and class announcements immediately.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 max-w-lg">
            <div className="rounded-2xl p-4 bg-[#541426]/75 border border-[#E5C991]/28 shadow-[0_12px_28px_-14px_rgba(24,5,11,0.5)]">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#E5C991]">
                <GraduationCap className="h-4 w-4 text-[#E5C991]" />
                Student Portal
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#FAF7F2]/75">
                Read-only access to daily and weekly classes, live room updates, and announcements.
              </p>
            </div>
            <div className="rounded-2xl p-4 bg-[#541426]/75 border border-[#E5C991]/28 shadow-[0_12px_28px_-14px_rgba(24,5,11,0.5)]">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#E5C991]">
                <ShieldCheck className="h-4 w-4 text-[#E5C991]" />
                Faculty Workspace
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#FAF7F2]/75">
                Full disruption recovery, conflict validation, PDF exports, and schedule oversight.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Champagne Gold Authentication Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <div className="glass-surface rounded-3xl p-6 sm:p-8 w-full max-w-[460px] mx-auto lg:ml-auto text-[#292329]">
            {notice && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-[#FAF7F2] border border-[#C69C55]/50 px-3.5 py-2.5 text-[13px] text-[#541426]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#781F35]" />
                <span>{notice}</span>
              </div>
            )}

            {/* Role Toggle Tabs */}
            <div
              className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#541426]/18 p-1.5 border border-[#541426]/15"
              role="tablist"
              aria-label="Choose login role"
            >
              <button
                type="button"
                role="tab"
                aria-selected={role === 'STUDENT'}
                onClick={() => handleRoleSwitch('STUDENT')}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-[13.5px] font-semibold transition-all whitespace-nowrap ${
                  role === 'STUDENT'
                    ? 'bg-[#FAF7F2] text-[#292329] shadow-sm'
                    : 'text-[#3A2820] hover:text-[#292329]'
                }`}
              >
                <GraduationCap
                  className={`h-4 w-4 ${role === 'STUDENT' ? 'text-[#781F35]' : ''}`}
                />
                Student Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'FACULTY'}
                onClick={() => handleRoleSwitch('FACULTY')}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-[13.5px] font-semibold transition-all whitespace-nowrap ${
                  role === 'FACULTY'
                    ? 'bg-[#FAF7F2] text-[#292329] shadow-sm'
                    : 'text-[#3A2820] hover:text-[#292329]'
                }`}
              >
                <BookOpen
                  className={`h-4 w-4 ${role === 'FACULTY' ? 'text-[#781F35]' : ''}`}
                />
                Faculty Login
              </button>
            </div>

            <AnimatePresence mode="wait">
              {!forgotMode ? (
                <motion.form
                  key={`login-${role}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleSubmit}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <h2 className="font-display text-[21px] font-bold text-[#292329]">
                      {role === 'STUDENT' ? 'Sign in as Student' : 'Sign in as Faculty'}
                    </h2>
                    <p className="mt-1 text-[13.5px] text-[#433328]">
                      {role === 'STUDENT'
                        ? 'View your live daily schedule, weekly timetable, and updates.'
                        : 'Manage disruptions, resolve clashes, and publish timetable updates.'}
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl bg-[#FAF7F2] border border-[#C63D4F]/45 px-3.5 py-2.5 text-[13px] text-[#9E2B3B]"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C63D4F]" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-identifier"
                      className="block text-[13px] font-semibold text-[#292329]"
                    >
                      Email or User ID
                    </label>
                    <input
                      id="login-identifier"
                      type="text"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={
                        role === 'STUDENT'
                          ? 'ananya.sya@velapatrika.edu or SYA-101'
                          : 'coordinator@velapatrika.edu or FAC-001'
                      }
                      className="w-full rounded-xl border border-[#8E6A2E]/35 bg-[#FAF7F2] px-4 py-2.5 text-[14px] text-[#292329] placeholder:text-[#8E7F78] focus:border-[#541426] focus:outline-none focus:ring-4 focus:ring-[#541426]/15 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="login-password"
                        className="block text-[13px] font-semibold text-[#292329]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(true);
                          setResetIdentifier(identifier);
                          setResetFeedback(null);
                          setError(null);
                        }}
                        className="text-[12.5px] font-semibold text-[#541426] hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full rounded-xl border border-[#8E6A2E]/35 bg-[#FAF7F2] pl-4 pr-11 py-2.5 text-[14px] text-[#292329] placeholder:text-[#8E7F78] focus:border-[#541426] focus:outline-none focus:ring-4 focus:ring-[#541426]/15 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#5A4B44] hover:text-[#292329] transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-primary border border-[#E5C991]/25 px-5 py-3 text-[14.5px] font-semibold text-[#FAF7F2] shadow-[0_12px_24px_-8px_rgba(44,10,20,0.6)] hover:opacity-95 active:scale-[0.99] disabled:opacity-60 transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#E5C991]" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Login to {role === 'STUDENT' ? 'Student Portal' : 'Faculty Workspace'}
                        <ArrowRight className="h-4 w-4 text-[#E5C991]" />
                      </>
                    )}
                  </button>

                  {/* Quick-fill demo accounts */}
                  <div className="pt-4 border-t border-[#541426]/18 space-y-2.5">
                    <div className="text-[12px] font-semibold text-[#3D2E25]">
                      Demo {role === 'STUDENT' ? 'student' : 'faculty'} accounts (click to fill):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {demoList.map((acc) => (
                        <button
                          key={acc.userId}
                          type="button"
                          onClick={() => handleFillDemo(acc.email, acc.password)}
                          className="rounded-xl border border-[#8E6A2E]/30 bg-[#FAF7F2]/92 px-3 py-2 text-left hover:border-[#541426] hover:bg-[#FAF7F2] transition-colors"
                        >
                          <div className="text-[12.5px] font-semibold text-[#292329]">
                            {acc.label}
                          </div>
                          <div className="text-[11.5px] text-[#5C4E48] truncate tabular-nums">
                            {acc.userId} · {acc.password}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.form>
              ) : (
                <motion.form
                  key="forgot-form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleResetSubmit}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(false);
                        setResetFeedback(null);
                      }}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#541426] hover:underline mb-3"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back to sign in
                    </button>
                    <h2 className="font-display text-[21px] font-bold text-[#292329]">
                      Reset {role === 'STUDENT' ? 'Student' : 'Faculty'} Password
                    </h2>
                    <p className="mt-1 text-[13.5px] text-[#433328]">
                      Enter your registered Email or User ID to request recovery instructions.
                    </p>
                  </div>

                  {resetFeedback && (
                    <div
                      role="status"
                      className={`flex items-start gap-2.5 rounded-xl bg-[#FAF7F2] px-3.5 py-2.5 text-[13px] border ${
                        resetFeedback.tone === 'success'
                          ? 'border-[#16845B]/45 text-[#0F6143]'
                          : 'border-[#C63D4F]/45 text-[#9E2B3B]'
                      }`}
                    >
                      {resetFeedback.tone === 'success' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#16845B]" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C63D4F]" />
                      )}
                      <span>{resetFeedback.text}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="reset-identifier"
                      className="block text-[13px] font-semibold text-[#292329]"
                    >
                      Email or User ID
                    </label>
                    <input
                      id="reset-identifier"
                      type="text"
                      value={resetIdentifier}
                      onChange={(e) => setResetIdentifier(e.target.value)}
                      placeholder={
                        role === 'STUDENT'
                          ? 'ananya.sya@velapatrika.edu'
                          : 'coordinator@velapatrika.edu'
                      }
                      className="w-full rounded-xl border border-[#8E6A2E]/35 bg-[#FAF7F2] px-4 py-2.5 text-[14px] text-[#292329] placeholder:text-[#8E7F78] focus:border-[#541426] focus:outline-none focus:ring-4 focus:ring-[#541426]/15"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isResetting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-primary border border-[#E5C991]/25 px-5 py-3 text-[14px] font-semibold text-[#FAF7F2] shadow-[0_12px_24px_-8px_rgba(44,10,20,0.6)] hover:opacity-95 disabled:opacity-60 transition-all"
                  >
                    {isResetting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#E5C991]" />
                        Sending reset link...
                      </>
                    ) : (
                      'Send Reset Instructions'
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
