import { motion } from 'framer-motion';
import { BookOpen, CalendarDays, Clock, GraduationCap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrandMark } from './Sidebar';

interface SplashScreenProps {
  onComplete: () => void;
}

const SPLASH_IMAGE_SRC = '/src/assets/images/splash_campus_edtech_1797933096077.jpg';

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const timer = window.setTimeout(
      onComplete,
      prefersReducedMotion ? 950 : 2300,
    );

    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      key="velapatrika-splash"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.015 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[100] flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#541426]"
      role="status"
      aria-live="polite"
      aria-label="VELAPATRIKA — Where Every Schedule Finds Its Order."
    >
      {/* Subtle architectural academic grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(229, 201, 145, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(229, 201, 145, 0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Modern campus & EdTech illustration layer */}
      {!imageFailed ? (
        <motion.div
          initial={{ opacity: 0, scale: 1.03, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-0"
        >
          <img
            src={SPLASH_IMAGE_SRC}
            alt="University students collaborating with books, laptops, and academic timetable grids"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-bottom sm:object-center opacity-95"
          />
          {/* Balanced burgundy readability scrim keeping brand text crisp */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(84, 20, 38, 0.86) 0%, rgba(120, 31, 53, 0.62) 42%, rgba(84, 20, 38, 0.14) 72%, rgba(84, 20, 38, 0.28) 100%)',
            }}
          />
        </motion.div>
      ) : (
        /* Styled CSS/SVG academic fallback if image asset fails to load */
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#541426] via-[#781F35] to-[#541426]"
        >
          <div className="absolute inset-x-0 bottom-10 mx-auto flex max-w-2xl items-center justify-center gap-10 text-[#E5C991]/25">
            <BookOpen className="h-12 w-12" />
            <CalendarDays className="h-12 w-12" />
            <Clock className="h-12 w-12" />
            <GraduationCap className="h-12 w-12" />
          </div>
        </div>
      )}

      {/* Centered Modern EdTech Brand Identity */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center pb-36 sm:pb-48 lg:pb-52">
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mb-4"
        >
          <BrandMark />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.62, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-bold uppercase tracking-[0.07em] leading-none text-[#E5C991] select-none"
          style={{
            fontSize: 'clamp(2.2rem, 6vw, 4.35rem)',
            textShadow: '0 8px 28px rgba(32, 6, 14, 0.55)',
          }}
        >
          VELAPATRIKA
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.58, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          lang="mr"
          className="mt-2 font-medium text-[#E5C991]/92 leading-snug select-none"
          style={{
            fontFamily: 'var(--font-devanagari)',
            fontSize: 'clamp(1.15rem, 2.3vw, 1.65rem)',
            textShadow: '0 4px 18px rgba(32, 6, 14, 0.45)',
          }}
        >
          वेळापत्रिका
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mt-3.5 font-sans font-medium tracking-[0.015em] text-[#FAF7F2] leading-relaxed select-none"
          style={{
            fontSize: 'clamp(0.95rem, 1.6vw, 1.18rem)',
            textShadow: '0 2px 14px rgba(32, 6, 14, 0.5)',
          }}
        >
          Where Every Schedule Finds Its Order.
        </motion.p>

        {/* Minimal horizontal academic timeline progress bar */}
        <div
          aria-hidden="true"
          className="mt-7 h-[2px] w-36 overflow-hidden rounded-full bg-[#FAF7F2]/20"
        >
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 2.0, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full rounded-full bg-gradient-to-r from-[#C69C55] via-[#E5C991] to-[#FAF7F2]"
          />
        </div>
      </div>

      {/* Subtle bottom academic context strip */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed inset-x-0 bottom-5 z-10 flex items-center justify-center gap-3 px-6 text-[12px] font-medium text-[#FAF7F2]/85"
      >
        <span className="inline-flex items-center gap-1.5">
          <GraduationCap className="h-3.5 w-3.5 text-[#E5C991]" />
          Academic Scheduling
        </span>
        <span aria-hidden="true" className="text-[#E5C991]/60">·</span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-[#E5C991]" />
          Smart Timetables
        </span>
        <span aria-hidden="true" className="hidden sm:inline text-[#E5C991]/60">·</span>
        <span className="hidden sm:inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#E5C991]" />
          Live Updates
        </span>
      </motion.div>
    </motion.div>
  );
}
