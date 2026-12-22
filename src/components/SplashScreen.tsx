import { motion } from 'framer-motion';
import { useEffect } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const timer = window.setTimeout(
      onComplete,
      prefersReducedMotion ? 900 : 1950,
    );

    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      key="velapatrika-splash"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[100] flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#781F35] px-6 text-center"
      role="status"
      aria-live="polite"
      aria-label="VELAPATRIKA — Where Every Schedule Finds Its Order."
    >
      {/* Subtle deep burgundy vignette & restrained warm champagne center glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(229, 201, 145, 0.14) 0%, rgba(120, 31, 53, 0) 46%), radial-gradient(circle at 50% 50%, rgba(120, 31, 53, 0) 35%, rgba(62, 13, 27, 0.72) 100%)',
        }}
      />

      <div className="relative flex flex-col items-center justify-center max-w-3xl mx-auto">
        {/* Primary English Brand Wordmark */}
        <motion.h1
          initial={{ opacity: 0, y: 14, letterSpacing: '0.18em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.14em' }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-bold uppercase leading-none text-[#E5C991] select-none"
          style={{
            fontSize: 'clamp(2.15rem, 6.4vw, 4.75rem)',
            textShadow: '0 8px 34px rgba(42, 9, 18, 0.45)',
          }}
        >
          <span
            style={{
              backgroundImage: 'linear-gradient(180deg, #F5E5BF 0%, #E5C991 58%, #C69C55 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            VELAPATRIKA
          </span>
        </motion.h1>

        {/* Devanagari Identity */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          lang="mr"
          className="mt-3 font-medium text-[#E5C991]/92 leading-snug select-none"
          style={{
            fontFamily: 'var(--font-devanagari)',
            fontSize: 'clamp(1.25rem, 2.9vw, 2.1rem)',
            textShadow: '0 4px 20px rgba(42, 9, 18, 0.35)',
          }}
        >
          वेळापत्रिका
        </motion.div>

        {/* Minimal Champagne Gold Hairline Divider */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="my-5 h-px w-24 origin-center bg-gradient-to-r from-transparent via-[#E5C991]/80 to-transparent"
        />

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="font-accent text-[#FAF7F2]/95 leading-relaxed tracking-[0.02em] select-none"
          style={{
            fontSize: 'clamp(1.15rem, 2.2vw, 1.6rem)',
          }}
        >
          Where Every Schedule Finds Its Order.
        </motion.p>
      </div>
    </motion.div>
  );
}
