import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Waves } from 'lucide-react';

interface AdventureIntroProps {
  isOpen: boolean;
  playerName: string;
  onStart: () => void;
}

export function AdventureIntro({ isOpen, playerName, onStart }: AdventureIntroProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const actionButtonRef = useRef<HTMLButtonElement>(null);
  const skipButtonRef = useRef<HTMLButtonElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setIsVideoPlaying(false);
    setVideoError(false);
  }, [isOpen]);

  const handleClose = useCallback(() => {
    videoRef.current?.pause();
    setIsVideoPlaying(false);
    onStart();
  }, [onStart]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusableElements = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), video[controls], [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusableElements?.length) {
        event.preventDefault();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleClose, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (isVideoPlaying) skipButtonRef.current?.focus();
    else actionButtonRef.current?.focus();
  }, [isOpen, isVideoPlaying]);

  const startStory = () => {
    setVideoError(false);
    setIsVideoPlaying(true);
    const video = videoRef.current;
    if (video) {
      void video.play().catch(() => {
        setIsVideoPlaying(false);
        setVideoError(true);
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="adventure-intro-title"
          ref={dialogRef}
          className="fixed inset-0 z-[120] overflow-y-auto bg-[#030817] p-0 text-slate-100"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            src="/issatso-island.jpeg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(180deg,rgba(3,8,23,0.2)_0%,rgba(3,8,23,0.18)_34%,rgba(3,8,23,0.68)_58%,#030817_100%),radial-gradient(ellipse_at_50%_18%,rgba(0,184,255,0.16),transparent_55%)]"
          />

          <motion.video
            ref={videoRef}
            className={`fixed inset-0 z-[121] h-[100dvh] w-screen bg-black object-cover ${isVideoPlaying ? 'pointer-events-auto' : 'pointer-events-none'}`}
            src="/introvid/intro.mp4"
            preload="auto"
            controls={isVideoPlaying}
            playsInline
            tabIndex={isVideoPlaying ? 0 : -1}
            aria-hidden={!isVideoPlaying}
            aria-label="Treasure Hunt story intro video"
            initial={{ opacity: 0, scale: 1.015 }}
            animate={{ opacity: isVideoPlaying ? 1 : 0, scale: isVideoPlaying ? 1 : 1.015 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            onEnded={handleClose}
            onError={() => {
              if (isVideoPlaying) {
                setIsVideoPlaying(false);
                setVideoError(true);
              }
            }}
          />

          <button
            ref={skipButtonRef}
            type="button"
            onClick={handleClose}
            className="fixed right-4 top-4 z-[130] min-h-10 rounded-full border border-white/20 bg-[#07132E]/70 px-4 text-xs font-semibold text-slate-100 shadow-lg backdrop-blur-md transition-colors hover:bg-[#0A1B42] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] sm:right-6 sm:top-[max(1.5rem,env(safe-area-inset-top))]"
          >
            {isVideoPlaying ? 'Skip video' : 'Skip intro'}
          </button>

          <AnimatePresence mode="wait">
            {!isVideoPlaying && (
              <motion.div
                key="opening"
                className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-5xl items-end justify-center px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-24 sm:px-10 sm:pb-12 sm:pt-28"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.section
                  aria-labelledby="adventure-intro-title"
                  className="w-full overflow-hidden bg-transparent text-center"
                  initial={{ opacity: 0, y: 18, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mx-auto flex max-w-3xl flex-col items-center">
                    <p className="mb-3 inline-flex rounded-full border border-[#F5C542]/45 bg-[#07132E]/75 px-3 py-1.5 text-[0.65rem] font-black uppercase tracking-[0.22em] text-[#F5C542] shadow-lg backdrop-blur-sm sm:mb-4 sm:text-xs">
                      ISSATSo · Sousse
                    </p>
                    <h1
                      id="adventure-intro-title"
                      className="font-display text-4xl font-black uppercase leading-[0.95] tracking-wide text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-6xl md:text-7xl"
                    >
                      The Treasure Hunt
                    </h1>
                    <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:mt-6 sm:text-lg">
                      {`Welcome, ${playerName}. Gérard the parrot scattered Barbe-Rouillée’s treasure map across campus. Follow the clues, collect its pieces, and find the treasure.`}
                    </p>
                    {videoError && (
                      <p role="alert" className="mt-4 text-sm text-amber-200">
                        The intro video could not be played. You can skip it and begin the hunt.
                      </p>
                    )}
                    <motion.button
                      ref={actionButtonRef}
                      type="button"
                      onClick={startStory}
                      className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#F5C542] to-[#FDE68A] px-8 py-3 text-sm font-black uppercase tracking-wider text-[#07132E] shadow-[0_8px_30px_rgba(245,197,66,0.45)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 sm:mt-7"
                      whileTap={{ scale: 0.96 }}
                    >
                      Start the story <Waves className="h-5 w-5" aria-hidden="true" />
                    </motion.button>
                  </div>
                </motion.section>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
