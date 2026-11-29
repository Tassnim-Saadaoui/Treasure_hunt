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
                className="relative mx-auto flex min-h-[calc(100svh-2.5rem)] w-full max-w-3xl flex-col items-center justify-center"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.p
                  className="text-xs font-black uppercase tracking-[0.24em] text-[#F5C542]"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  ISSATSo · Sousse
                </motion.p>
                <h1
                  id="adventure-intro-title"
                  className="mt-1 text-center font-display text-3xl font-black uppercase tracking-wide text-white sm:text-5xl"
                >
                  The Treasure Hunt
                </h1>
                <motion.div
                  className="flex w-full flex-col items-center text-center"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.65 }}
                >
                  <p className="mt-6 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-lg">
                    {`Welcome, ${playerName}! The pirate Barbe-Rouill\u00e9e hid a treasure on the ISSATSo campus. G\u00e9rard, a thieving parrot who roams the grounds, stole the map to strengthen his nest and tore it apart. Follow his trail and rebuild the map to find the treasure.`}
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
                    className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#F5C542] to-[#FDE68A] px-8 py-3 text-sm font-black uppercase tracking-wider text-[#07132E] shadow-[0_8px_30px_rgba(245,197,66,0.3)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70"
                    whileTap={{ scale: 0.96 }}
                  >
                    Start the story <Waves className="h-5 w-5" aria-hidden="true" />
                  </motion.button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
