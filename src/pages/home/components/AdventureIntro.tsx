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
          className="fixed inset-0 z-[120] overflow-y-auto bg-[#030817]/95 px-4 py-5 text-slate-100 backdrop-blur-md sm:px-6 sm:py-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,184,255,0.18),transparent_52%),radial-gradient(ellipse_at_50%_100%,rgba(245,197,66,0.12),transparent_48%)]"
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
            className="absolute right-4 top-4 z-[130] min-h-10 rounded-full border border-white/15 bg-[#0A1B42]/80 px-4 text-xs font-semibold text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] sm:right-6 sm:top-6"
          >
            {isVideoPlaying ? 'Skip video' : 'Skip intro'}
          </button>

          <AnimatePresence mode="wait">
            {!isVideoPlaying && (
              <motion.div
                key="opening"
                className="relative mx-auto flex min-h-[calc(100svh-2.5rem)] w-full max-w-3xl items-center justify-center py-12 sm:py-16"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.section
                  aria-labelledby="adventure-intro-title"
                  className="w-full overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#081735]/95 shadow-[0_30px_100px_rgba(0,0,0,0.55)] ring-1 ring-[#F5C542]/10"
                  initial={{ opacity: 0, y: 18, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="relative isolate flex min-h-52 items-end overflow-hidden sm:min-h-72">
                    <img
                      src="/issatso-island.jpeg"
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 bg-gradient-to-t from-[#081735] via-[#081735]/25 to-[#081735]/10"
                    />
                    <div className="px-6 pb-5 sm:px-9 sm:pb-7">
                      <p className="mb-2 inline-flex rounded-full border border-[#F5C542]/35 bg-[#07132E]/70 px-3 py-1 text-[0.65rem] font-black uppercase tracking-[0.22em] text-[#F5C542] backdrop-blur-sm sm:text-xs">
                        ISSATSo · Sousse
                      </p>
                      <h1
                        id="adventure-intro-title"
                        className="font-display text-3xl font-black uppercase leading-none tracking-wide text-white drop-shadow-lg sm:text-5xl"
                      >
                        The Treasure Hunt
                      </h1>
                    </div>
                  </div>

                  <div className="flex flex-col items-center px-6 pb-7 pt-5 text-center sm:px-10 sm:pb-9 sm:pt-6">
                    <p className="max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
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
                    className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#F5C542] to-[#FDE68A] px-8 py-3 text-sm font-black uppercase tracking-wider text-[#07132E] shadow-[0_8px_30px_rgba(245,197,66,0.3)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 sm:mt-6"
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
