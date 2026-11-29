import { useEffect } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface ChallengeSuccessOverlayProps {
  isOpen: boolean;
  title: string;
  message: string;
  clue: string;
  isCorrect?: boolean;
  onContinue: () => void;
}

const REDIRECT_DELAY_MS = 5000;

export function ChallengeSuccessOverlay({
  isOpen,
  title,
  message,
  clue,
  isCorrect = true,
  onContinue,
}: ChallengeSuccessOverlayProps) {
  useEffect(() => {
    if (!isOpen) return;
    const timerId = window.setTimeout(onContinue, REDIRECT_DELAY_MS);
    return () => window.clearTimeout(timerId);
  }, [isOpen, onContinue]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-[#020D1A]/85 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="challenge-success-title"
            className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-[#38BDF8]/25 bg-[#061322] p-7 text-center shadow-2xl sm:p-8"
            initial={{ scale: 0.84, opacity: 0, y: 22 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 10 }}
            transition={{ delay: 0.08, type: 'spring', stiffness: 320, damping: 25 }}
          >
            <motion.div
              className={`mb-5 flex justify-center ${isCorrect ? 'text-[#38BDF8]' : 'text-amber-300'}`}
              initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
              animate={{ scale: [0.5, 1.15, 1], rotate: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.55, ease: 'easeOut' }}
              aria-hidden="true"
            >
              <CheckCircle2 className="h-14 w-14" strokeWidth={1.6} />
            </motion.div>

            <p className={`mb-1 font-mono text-[11px] font-bold uppercase tracking-[0.22em] ${
              isCorrect ? 'text-[#38BDF8]' : 'text-amber-300'
            }`}>
              {isCorrect ? 'Challenge complete' : 'Incorrect answer · 0 points'}
            </p>
            <h2 id="challenge-success-title" className="font-display text-2xl font-bold text-white sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{message}</p>

            {isCorrect && (
              <div className="mt-6 rounded-2xl border border-[#38BDF8]/25 bg-[#38BDF8]/5 py-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#38BDF8]">
                  Clue for the next stage
                </p>
                <p className="mt-1 break-words font-mono text-3xl font-black tracking-[0.2em] text-white">
                  {clue}
                </p>
              </div>
            )}

            <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-[#38BDF8]"
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: REDIRECT_DELAY_MS / 1000, ease: 'linear' }}
              />
            </div>

            <button
              type="button"
              onClick={onContinue}
              className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
