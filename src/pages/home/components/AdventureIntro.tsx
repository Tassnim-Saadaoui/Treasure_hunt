import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BotMessageSquare,
  Drone,
  KeyRound,
  Map,
  QrCode,
  Radio,
  Waves,
} from 'lucide-react';
import type { SoundEffectName } from '../../../domain/hunt/types';
import { soundEngine } from '../../../lib/audio/soundEngine';
import {
  getAudioContext,
  playDrumSequence,
  unlockAudioContext,
  type DrumHit,
} from '../../challenges/challenge5/lib/drumPlayer';

interface AdventureIntroProps {
  isOpen: boolean;
  playerName: string;
  onStart: () => void;
}

interface StoryScene {
  id: 'signal' | 'qr' | 'drone' | 'code' | 'chatbots' | 'map';
  title: string;
  narration: string;
  sound?: SoundEffectName;
}

const STORY_SCENES: StoryScene[] = [
  {
    id: 'signal',
    title: 'Barbe-Rouillée’s drum signal',
    narration: 'At launch, the pirate’s rhythm rings across ISSATSo. Follow its pattern to discover the campus landmark hiding the first QR code.',
  },
  {
    id: 'qr',
    title: 'The QR code reveals the trail',
    narration: 'Scan the code at the landmark to open the flight log of an ISSATSo campus supply-delivery drone.',
    sound: 'compassTick',
  },
  {
    id: 'drone',
    title: 'The delivery drone catches Gérard by chance!',
    narration: 'Its safety camera accidentally filmed Gérard escaping with part of the map. Rain soaked the parcel on its route and grounded the drone before the video could be recovered.',
    sound: 'stepUnlock',
  },
  {
    id: 'code',
    title: 'The parcel label holds an access code',
    narration: 'The parcel’s delivery label carries the code for the drone’s flight-control console. Enter it, then guide the drone through the storm to recover its last signal.',
    sound: 'keyTurn',
  },
  {
    id: 'chatbots',
    title: 'Three chatbots. One truth.',
    narration: 'The recovered signal leads to three archive terminals. Exactly one chatbot tells the truth; use their reports to locate Gérard’s nest and the torn map.',
    sound: 'hint',
  },
  {
    id: 'map',
    title: 'Rebuild the pirate’s map',
    narration: 'Gérard tore Barbe-Rouillée’s only map into twelve pieces to strengthen his nest. Use the report to find the pieces, reassemble the map, and follow the red X to the treasure at ISSATSo in Sousse!',
    sound: 'correct',
  },
];

const INTRO_SIGNAL: DrumHit[] = ['P', 'P', 'C', 'S', 'P', 'P', 'C', 'C', 'S', 'P', 'P', 'C', 'C', 'C'];

function StoryIllustration({ scene }: { scene: StoryScene }) {
  const Icon = scene.id === 'signal'
    ? Radio
    : scene.id === 'qr'
      ? QrCode
      : scene.id === 'drone'
        ? Drone
        : scene.id === 'code'
          ? KeyRound
          : scene.id === 'chatbots'
            ? BotMessageSquare
            : Map;

  return (
    <div className="relative flex h-40 items-center justify-center" aria-hidden="true">
      <motion.div
        className="flex h-24 w-24 items-center justify-center rounded-3xl border border-cyan-200/50 bg-[#09254A] text-cyan-200 shadow-[0_0_34px_rgba(56,189,248,0.3)]"
        animate={{ y: [0, -7, 0], rotate: scene.id === 'map' ? [-3, 3, -3] : 0 }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Icon className="h-12 w-12" strokeWidth={1.5} />
      </motion.div>
      {scene.id === 'signal' && (
        <motion.span
          className="absolute bottom-3 text-3xl text-cyan-200"
          animate={{ scaleX: [0.7, 1.2, 0.7], opacity: [0.45, 1, 0.45] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        >
          <Waves className="h-8 w-8" />
        </motion.span>
      )}
      {(scene.id === 'drone' || scene.id === 'map') && (
        <motion.span
          className="absolute right-[22%] top-4 text-4xl"
          animate={{ x: [0, 35, 0], y: [0, -8, 0], rotate: [0, 12, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          🦜
        </motion.span>
      )}
    </div>
  );
}

export function AdventureIntro({ isOpen, playerName, onStart }: AdventureIntroProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const actionButtonRef = useRef<HTMLButtonElement>(null);
  const skipButtonRef = useRef<HTMLButtonElement>(null);
  const signalPlaybackRef = useRef<(() => void) | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(-1);
  const currentScene = STORY_SCENES[sceneIndex];
  const isStoryFinished = sceneIndex >= STORY_SCENES.length;

  useEffect(() => {
    if (!isOpen) return;
    setIsPlaying(false);
    setSceneIndex(-1);
    return () => signalPlaybackRef.current?.();
  }, [isOpen]);

  const handleClose = useCallback(() => {
    signalPlaybackRef.current?.();
    signalPlaybackRef.current = null;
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
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
    if (!isPlaying || isStoryFinished) actionButtonRef.current?.focus();
    else skipButtonRef.current?.focus();
  }, [isOpen, isPlaying, isStoryFinished]);

  useEffect(() => {
    if (!isOpen || !isPlaying || !currentScene) return;
    const timerId = window.setTimeout(
      () => setSceneIndex((current) => current + 1),
      3600
    );
    return () => window.clearTimeout(timerId);
  }, [currentScene, isOpen, isPlaying]);

  useEffect(() => {
    if (!isOpen || !isPlaying || !currentScene?.sound) return;
    soundEngine.play(currentScene.sound);
  }, [currentScene, isOpen, isPlaying]);

  const startStory = () => {
    if (soundEngine.isEnabled()) {
      soundEngine.play('stepUnlock');
      const audioContext = getAudioContext();
      if (audioContext) {
        unlockAudioContext(audioContext);
        signalPlaybackRef.current = playDrumSequence(
          audioContext,
          INTRO_SIGNAL,
          108,
          () => undefined,
          () => {
            signalPlaybackRef.current = null;
          }
        );
      }
    }
    setIsPlaying(true);
    setSceneIndex(0);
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
          transition={{ duration: 0.3 }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,184,255,0.18),transparent_52%),radial-gradient(ellipse_at_50%_100%,rgba(245,197,66,0.12),transparent_48%)]"
          />
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 z-20 min-h-10 rounded-full border border-white/15 bg-[#0A1B42]/80 px-4 text-xs font-semibold text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] sm:right-6 sm:top-6"
          >
            Skip intro
          </button>
          <div className="relative mx-auto flex min-h-[calc(100svh-2.5rem)] w-full max-w-3xl flex-col items-center justify-center">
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

            <AnimatePresence mode="wait">
              {!isPlaying ? (
                <motion.div
                  key="opening"
                  className="flex w-full flex-col items-center text-center"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.35 }}
                >
                  <motion.p
                    className="mt-6 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-lg"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.65 }}
                  >
                    {`Welcome, ${playerName}! The pirate Barbe-Rouillée hid a treasure on the ISSATSo campus. Gérard, a thieving parrot who roams the grounds, stole the map to strengthen his nest and tore it apart. Follow his trail and rebuild the map to find the treasure.`}
                  </motion.p>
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
              ) : currentScene ? (
                <motion.div
                  key={currentScene.id}
                  aria-live="polite"
                  aria-atomic="true"
                  className="flex w-full flex-col items-center text-center"
                  initial={{ opacity: 0, y: 28, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -24, scale: 0.98 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mt-1 w-full max-w-md">
                    <StoryIllustration scene={currentScene} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#F5C542]">
                    Challenge {sceneIndex + 1} of 6
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-black text-white sm:text-4xl">
                    {currentScene.title}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                    {currentScene.narration}
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Story progress"
                    aria-valuemin={0}
                    aria-valuemax={STORY_SCENES.length}
                    aria-valuenow={sceneIndex + 1}
                    className="mt-6 flex w-full max-w-xs gap-1.5"
                  >
                    {STORY_SCENES.map((scene, index) => (
                      <span
                        key={scene.id}
                        className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                          index <= sceneIndex ? 'bg-[#F5C542]' : 'bg-white/15'
                        }`}
                      />
                    ))}
                  </div>
                </motion.div>
              ) : isStoryFinished ? (
                <motion.div
                  key="finished"
                  className="flex flex-col items-center text-center"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                >
                  <h2 className="mt-8 font-display text-2xl font-black text-white sm:text-4xl">
                    Gérard’s trail starts now!
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                    Listen for the pirate’s signal, recover the access code, question the chatbots, and find the map.
                  </p>
                  <button
                    ref={actionButtonRef}
                    type="button"
                    onClick={handleClose}
                    className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#F5C542] to-[#FDE68A] px-8 py-3 text-sm font-black uppercase tracking-wider text-[#07132E] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70"
                  >
                    Begin the hunt <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {isPlaying && !isStoryFinished && (
              <button
                ref={skipButtonRef}
                type="button"
                onClick={handleClose}
                className="mt-7 min-h-10 rounded-full px-4 text-xs font-semibold text-slate-400 underline decoration-slate-500 underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]"
              >
                Skip story
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
