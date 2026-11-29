import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Building2, Info, LockKeyhole, ScanEye, Video } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChallengePageProps } from '../types';
import { DroneAccessCodePuzzle } from './components/DroneAccessCodePuzzle';
import { DroneNavigationPuzzle } from './components/DroneNavigationPuzzle';
import { DroneScene } from '../challenge2/components/DroneScene';
import { soundEngine } from '../../../lib/audio/soundEngine';
import { useAnswerCooldown } from '../hooks/useAnswerCooldown';

export function Challenge4Page({
  completedIds,
  isUnlocked,
  onComplete,
  onVoyageToMap,
}: ChallengePageProps) {
  const [hasSolved, setHasSolved]     = useState(completedIds.includes(4));
  const [isPackageReleased, setIsPackageReleased] = useState(completedIds.includes(4));
  const [showOverlay, setShowOverlay] = useState(false);
  const [isAccessCodeRevealed, setIsAccessCodeRevealed] = useState(false);
  const [wrongMessage, setWrongMessage] = useState('');
  const { isLocked, remainingSeconds, startCooldown } = useAnswerCooldown('drone-room-code');
  const redirectTimerRef              = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) window.clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const handleCodeAccepted = () => {
    setIsPackageReleased(true);
  };

  const handleDroneReturned = () => {
    setHasSolved(true);
    onComplete(4);
    soundEngine.play('treasureFanfare');
    setShowOverlay(true);

    // Auto-redirect after 5 s if the player doesn't click
    redirectTimerRef.current = window.setTimeout(() => onVoyageToMap(4), 5000);
  };

  const handleManualRedirect = () => {
    if (redirectTimerRef.current !== null) window.clearTimeout(redirectTimerRef.current);
    onVoyageToMap(4);
  };

  const handleWrongAttempt = (message: string) => {
    setWrongMessage(message);
    startCooldown();
  };

  return (
    <>
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            key="ch4-overlay"
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
          >
            {/* Blurred backdrop */}
            <motion.div
              className="absolute inset-0 bg-[#020D1A]/85 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            />

            {/* Card */}
            <motion.div
              className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-[#38BDF8]/25 bg-[#061322] p-8 text-center shadow-2xl"
              initial={{ scale: 0.82, opacity: 0, y: 24 }}
              animate={{ scale: 1,    opacity: 1, y: 0  }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 320, damping: 24 }}
            >
              <div className="mb-6 flex items-center justify-center text-[#38BDF8]" aria-hidden="true">
                <motion.div
                  initial={{ opacity: 0, scale: 0.6, y: 8 }}
                  animate={{ opacity: [0, 1, 1, 0], scale: [0.6, 1.15, 1.1, 0.8], y: [8, 0, -4, -20] }}
                  transition={{ duration: 1.2, times: [0, 0.25, 0.6, 1], ease: 'easeOut' }}
                >
                  <Video className="h-14 w-14" strokeWidth={1.5} />
                </motion.div>
              </div>

              <motion.p
                className="mb-1 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#38BDF8]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Drone returned
              </motion.p>

              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Video uploaded!
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                The drone is back at ISSATSo. Its video is on the archive computers, where the three chatbots can help find Gérard’s nest.
              </p>

              <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-[#38BDF8]/25 bg-[#38BDF8]/5 py-4 text-sm font-semibold text-[#BAE6FD]">
                <BadgeCheck className="h-5 w-5 text-[#38BDF8]" />
                Archive computers ready
              </div>

              <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-[#38BDF8]"
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 5, ease: 'linear' }}
                />
              </div>

              <button
                type="button"
                onClick={handleManualRedirect}
                className="mt-4 flex min-h-11 w-full items-center justify-center rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                Return to the map
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="mx-auto w-full max-w-xl space-y-4 pb-8">
        <header className="relative overflow-hidden rounded-[2rem] border border-[#00B8FF]/60 bg-gradient-to-br from-[#101A42] via-[#071A3B] to-[#04132D] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.4)] sm:p-7">
          <div aria-hidden="true" className="pointer-events-none absolute -left-12 -top-14 h-48 w-48 rounded-full bg-[#E11D48]/20 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-14 bottom-0 h-48 w-48 rounded-full bg-[#00B8FF]/10 blur-3xl" />

          <div className="relative flex justify-center pt-1">
            <div className="relative flex h-32 w-52 items-center justify-center rounded-[2rem] border border-dashed border-[#00B8FF]/25 bg-[#061735]/55">
              <span aria-hidden="true" className="absolute -left-1 -top-1 h-6 w-6 rounded-tl-lg border-l-[5px] border-t-[5px] border-[#00B8FF]" />
              <span aria-hidden="true" className="absolute -right-1 -top-1 h-6 w-6 rounded-tr-lg border-r-[5px] border-t-[5px] border-[#00B8FF]" />
              <span aria-hidden="true" className="absolute -bottom-1 -left-1 h-6 w-6 rounded-bl-lg border-b-[5px] border-l-[5px] border-[#00B8FF]" />
              <span aria-hidden="true" className="absolute -bottom-1 -right-1 h-6 w-6 rounded-br-lg border-b-[5px] border-r-[5px] border-[#00B8FF]" />
              <Building2 className="h-24 w-24 text-[#00B8FF] sm:h-28 sm:w-28" strokeWidth={1.25} />
              <span className="absolute bottom-4 right-7 rounded-full border-4 border-[#071A3B] bg-[#E11D48] p-2 text-white shadow-lg sm:bottom-3 sm:right-6">
                <ScanEye className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2} />
              </span>
            </div>
          </div>

          <h1 className="relative mt-3 text-center font-display text-3xl font-black italic leading-tight text-white sm:mt-4 sm:text-4xl">
            The<br /><span className="text-[#F22555]">Drone Navigation</span>
          </h1>

          <div className="relative mt-3 flex justify-center">
            <span className="rounded-full border border-[#00B8FF]/50 bg-[#061735]/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-white shadow-[0_0_20px_rgba(0,184,255,0.12)]">
              <span className="mr-2 text-[#E11D48]">●</span>Drone Navigation · Challenge 4
            </span>
          </div>

          <div className="relative mt-6 rounded-[1.75rem] border border-[#00B8FF]/70 bg-[#0A2149]/80 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-6 w-6 shrink-0 text-[#00B8FF]" strokeWidth={2.5} />
              <div>
                <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#00B8FF]">The Situation</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-100 sm:text-base">
                  The package is too heavy, so the drone cannot fly. Use the code on its label to release it. Then guide the drone back to ISSATSo to upload its video to the archive computers.
                </p>
              </div>
            </div>
          </div>
        </header>

        {!isUnlocked ? (
          <div className="flex items-center gap-3 rounded-2xl border border-[#00B8FF]/25 bg-[#0A1B42] p-5 text-slate-300" role="status">
            <LockKeyhole className="h-5 w-5 shrink-0 text-[#00B8FF]" />
            <p>This stage is still locked. Complete the previous stages to continue.</p>
          </div>
        ) : (
          <div className="rounded-[1.75rem] border border-[#00B8FF]/70 bg-[#0A2149] p-5 shadow-[0_18px_55px_rgba(0,0,0,0.28)] sm:p-6">
            <DroneScene
              canRevealAccessCode
              staticChallengeScene
              isAccessCodeRevealed={isAccessCodeRevealed}
              onAccessCodeReveal={() => setIsAccessCodeRevealed(true)}
            />
            {isPackageReleased ? (
              <>
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-300/25 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-100" role="status">
                  <LockKeyhole className="h-4 w-4 shrink-0 text-emerald-300" />
                  Package released. The drone can fly now.
                </div>
                <DroneNavigationPuzzle
                  isSolved={hasSolved}
                  onSolve={handleDroneReturned}
                />
              </>
            ) : (
              <DroneAccessCodePuzzle
                isSolved={false}
                isLocked={isLocked}
                remainingSeconds={remainingSeconds}
                onSolve={handleCodeAccepted}
                onWrongAttempt={handleWrongAttempt}
              />
            )}
            {wrongMessage && (
              <p className="mt-4 text-sm text-amber-200" role="alert">{wrongMessage}</p>
            )}
          </div>
        )}
      </section>
    </>
  );
}
