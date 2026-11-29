import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Lock, Ship, Sparkles } from 'lucide-react';
import { CHALLENGES, CHALLENGE_CONTENT_ID_BY_STAGE } from '../../../data/challenges';
import { soundEngine } from '../../../lib/audio/soundEngine';
import type { ChallengeId } from '../../../domain/hunt/types';
import { ChallengeIcon, TreasureChestIllustration } from '../../../components/artwork/ChallengeArtwork';

export interface VoyageTransition {
  fromId: ChallengeId;
  toId: ChallengeId | 'treasure';
}

interface TreasureTrailMapProps {
  completedIds: ChallengeId[];
  nextRecommendedId: ChallengeId;
  maxUnlockedId: ChallengeId;
  isAllCompleted: boolean;
  voyageTransition: VoyageTransition | null;
  onVoyageArrival: () => void;
  onSelectChallenge: (id: ChallengeId) => void;
  onPrimaryCta: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface TrailSegment {
  id: ChallengeId;
  d: string;
  p0: Point;
  p1: Point;
  p2: Point;
  p3: Point;
}

// ─── SVG viewBox: 100 × 175 (ratio ~1:1 avec un conteneur 360×630) ──────────
// Écart horizontal x=38 ↔ x=62 avec pas vertical dy=25 → vrai zigzag à ~45°
// et pointillés parfaitement réguliers.

const SVG_HEIGHT = 175;

const NODE_POS: Record<number, Point> = {
  1: { x: 38, y: 12 },
  2: { x: 62, y: 37 },
  3: { x: 38, y: 62 },
  4: { x: 62, y: 87 },
  5: { x: 38, y: 112 },
  6: { x: 62, y: 137 },
};

const TRAIL_SEGMENTS: TrailSegment[] = [
  { id: 1, d: 'M 38 12  C 56 15,  65 25,  62 37',  p0: { x: 38, y: 12 },  p1: { x: 56, y: 15 },  p2: { x: 65, y: 25 },  p3: { x: 62, y: 37 } },
  { id: 2, d: 'M 62 37  C 59 49,  36 50,  38 62',  p0: { x: 62, y: 37 },  p1: { x: 59, y: 49 },  p2: { x: 36, y: 50 },  p3: { x: 38, y: 62 } },
  { id: 3, d: 'M 38 62  C 40 74,  65 75,  62 87',  p0: { x: 38, y: 62 },  p1: { x: 40, y: 74 },  p2: { x: 65, y: 75 },  p3: { x: 62, y: 87 } },
  { id: 4, d: 'M 62 87  C 59 99,  36 100, 38 112', p0: { x: 62, y: 87 },  p1: { x: 59, y: 99 },  p2: { x: 36, y: 100 }, p3: { x: 38, y: 112 } },
  { id: 5, d: 'M 38 112 C 40 124, 65 125, 62 137', p0: { x: 38, y: 112 }, p1: { x: 40, y: 124 }, p2: { x: 65, y: 125 }, p3: { x: 62, y: 137 } },
  { id: 6, d: 'M 62 137 C 56 152, 40 158, 28 161', p0: { x: 62, y: 137 }, p1: { x: 56, y: 152 }, p2: { x: 40, y: 158 }, p3: { x: 28, y: 161 } },
];

const FULL_PATH = TRAIL_SEGMENTS.map((s) => s.d).join(' ');

function evalCurve(t: number, s: TrailSegment): Point {
  const u = 1 - t;
  return {
    x: u ** 3 * s.p0.x + 3 * u ** 2 * t * s.p1.x + 3 * u * t ** 2 * s.p2.x + t ** 3 * s.p3.x,
    y: u ** 3 * s.p0.y + 3 * u ** 2 * t * s.p1.y + 3 * u * t ** 2 * s.p2.y + t ** 3 * s.p3.y,
  };
}

export function TreasureTrailMap({
  completedIds,
  nextRecommendedId,
  maxUnlockedId,
  isAllCompleted,
  voyageTransition,
  onVoyageArrival,
  onSelectChallenge,
  onPrimaryCta,
}: TreasureTrailMapProps) {
  const [travelPos, setTravelPos] = useState<Point | null>(null);
  const [hasArrivedAtTreasure, setHasArrivedAtTreasure] = useState(false);
  const [showVictoryAnimation, setShowVictoryAnimation] = useState(false);
  const [isVictoryChestOpen, setIsVictoryChestOpen] = useState(false);

  useEffect(() => {
    if (!showVictoryAnimation) return;
    setIsVictoryChestOpen(false);
    const timerId = window.setTimeout(() => setIsVictoryChestOpen(true), 450);
    return () => window.clearTimeout(timerId);
  }, [showVictoryAnimation]);

  useEffect(() => {
    if (!voyageTransition) {
      setTravelPos(null);
      if (isAllCompleted) setHasArrivedAtTreasure(true);
      return;
    }
    if (voyageTransition.toId === 'treasure') setHasArrivedAtTreasure(false);
    const seg = TRAIL_SEGMENTS.find((s) => s.id === voyageTransition.fromId);
    if (!seg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (voyageTransition.toId === 'treasure') {
        setHasArrivedAtTreasure(true);
        setShowVictoryAnimation(true);
      }
      onVoyageArrival();
      return;
    }

    setTravelPos(seg.p0);
    const dur = 1800;
    const t0 = performance.now();
    let fid = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      setTravelPos(evalCurve(e, seg));
      if (p < 1) {
        fid = requestAnimationFrame(tick);
      } else {
        setTravelPos(null);
        if (voyageTransition.toId === 'treasure') {
          setHasArrivedAtTreasure(true);
          setShowVictoryAnimation(true);
        }
        soundEngine.play(voyageTransition.toId === 'treasure' ? 'treasureFanfare' : 'stepUnlock');
        onVoyageArrival();
      }
    };

    fid = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(fid);
  }, [isAllCompleted, onVoyageArrival, voyageTransition]);

  return (
    <section
      aria-label="NATEG Treasure Hunt"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#06132E] shadow-2xl"
    >
      {/* Halo rouge courbé en haut à droite */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 h-72 w-[135%] rounded-[100%] opacity-90"
        style={{
          background:
            'radial-gradient(ellipse at 82% 28%, rgba(220, 38, 38, 0.9) 0%, rgba(139, 18, 32, 0.8) 38%, rgba(30, 18, 56, 0.4) 72%, rgba(6, 19, 46, 0) 100%)',
        }}
      />

      {/* Halo rouge en bas derrière le coffre et le bouton */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 inset-x-0 h-64"
        style={{
          background:
            'radial-gradient(ellipse at 50% 90%, rgba(220, 38, 38, 0.82) 0%, rgba(153, 27, 27, 0.45) 45%, rgba(6, 19, 46, 0) 78%)',
        }}
      />

      {/* Étoiles subtiles dans le ciel bleu nuit */}
      <svg
        viewBox="0 0 400 760"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
      >
        {[
          { x: 30, y: 240, s: 10 },
          { x: 315, y: 265, s: 7 },
          { x: 355, y: 455, s: 9 },
          { x: 36, y: 545, s: 9 },
          { x: 332, y: 635, s: 7 },
        ].map((star, idx) => (
          <path
            key={idx}
            d={`M ${star.x} ${star.y - star.s} Q ${star.x} ${star.y} ${star.x + star.s} ${star.y} Q ${star.x} ${star.y} ${star.x} ${star.y + star.s} Q ${star.x} ${star.y} ${star.x - star.s} ${star.y} Q ${star.x} ${star.y} ${star.x} ${star.y - star.s} Z`}
            fill="#60A5FA"
            fillOpacity="0.55"
          />
        ))}
      </svg>

      {/* ── Hero ── */}
      <div className="relative z-10 px-4 pb-1 pt-4 text-center sm:px-6 sm:pb-2 sm:pt-5">
        <p className="font-display text-3xl font-bold tracking-[0.08em] text-[#F5C542] sm:text-4xl">
          NATEG
        </p>
        <h1 className="whitespace-nowrap font-display text-2xl font-extrabold leading-none tracking-[0.02em] text-[#F5C542] sm:text-3xl">
          TREASURE HUNT
        </h1>
        <p className="mt-1.5 text-sm font-extrabold tracking-wide text-white sm:mt-2 sm:text-base">
          THE GREAT CHALLENGE STARTS HERE!
        </p>
        <p className="mx-auto mt-0.5 max-w-md text-sm leading-snug text-slate-300 sm:text-base">
          Find the clues, solve the puzzles, and reach the final treasure!
        </p>
      </div>

      {/* ── Zone du parcours ── */}
      <div className="relative z-10 px-1 pb-2 sm:px-4">
        <div className="relative mx-auto h-[clamp(390px,52svh,500px)] w-full max-w-[380px] sm:h-[clamp(410px,54svh,520px)] sm:max-w-[400px]">
          {/* Tracé SVG pointillé doré + segments validés en vert */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 100 ${SVG_HEIGHT}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <filter id="goldGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="1.4" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="greenGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="1.8" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Chemin de base doré en pointillés */}
            <path
              d={FULL_PATH}
              fill="none"
              stroke="#F5C542"
              strokeWidth="1.5"
              strokeDasharray="2.5 3"
              strokeLinecap="round"
              opacity="0.82"
              filter="url(#goldGlow)"
            />

            {/* Segments complétés en vert lumineux */}
            {TRAIL_SEGMENTS.filter((s) => completedIds.includes(s.id)).map((s) => (
              <motion.path
                key={s.id}
                d={s.d}
                fill="none"
                stroke="#4ADE80"
                strokeWidth="2.1"
                strokeLinecap="round"
                filter="url(#greenGlow)"
                initial={voyageTransition?.fromId === s.id ? { pathLength: 0 } : false}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: voyageTransition?.fromId === s.id ? 1.8 : 0.4,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </svg>

          {/* Navire animé pendant la transition */}
          {travelPos && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${travelPos.x}%`,
                top: `${(travelPos.y / SVG_HEIGHT) * 100}%`,
              }}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-400/25 shadow-[0_0_18px_rgba(74,222,128,0.8)]">
                <Ship className="h-5 w-5 text-emerald-100" />
              </div>
            </div>
          )}

          {/* Nœuds des 6 challenges */}
          {CHALLENGES.map((challenge) => {
            const contentId = CHALLENGE_CONTENT_ID_BY_STAGE[challenge.id - 1];
            const isCompleted = completedIds.includes(challenge.id);
            const isUnlocked = challenge.id <= maxUnlockedId || isCompleted;
            const isNext = challenge.id === nextRecommendedId && !isAllCompleted;
            const isLeft = challenge.id % 2 === 1;
            const pos = NODE_POS[challenge.id];
            const topPct = (pos.y / SVG_HEIGHT) * 100;

            const handlePick = () => {
              if (!isUnlocked) return;
              soundEngine.play('click');
              onSelectChallenge(challenge.id);
            };

            return (
              <div
                key={challenge.id}
                className="absolute inset-x-0"
                style={{ top: `${topPct}%`, transform: 'translateY(-50%)' }}
              >
                {/* Icône sans bordure + libellé borné à 30% pour éviter tout contact avec le cercle */}
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={handlePick}
                  aria-label={`Challenge ${challenge.id} — ${challenge.title}`}
                  className={`group absolute top-1/2 -translate-y-1/2 flex w-[30%] flex-col items-center text-center transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] rounded-xl p-0.5 ${
                    isLeft ? 'left-[1%]' : 'right-[1%]'
                  } ${
                    isUnlocked
                      ? 'cursor-pointer hover:scale-105 active:scale-95'
                      : 'cursor-not-allowed opacity-60'
                  }`}
                >
                  <ChallengeIcon
                    id={contentId}
                    className={`h-8 w-8 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] sm:h-9 sm:w-9 ${
                      isCompleted
                        ? 'text-emerald-300'
                        : isNext
                          ? 'text-[#F5C542]'
                          : isUnlocked
                            ? 'text-[#38BDF8]'
                            : 'text-slate-400'
                    }`}
                  />

                  <span className="mt-0.5 text-[9px] font-semibold leading-tight text-white sm:text-[10px]">
                    Challenge {challenge.id}
                  </span>
                  <span
                    className={`text-[9px] font-bold leading-tight sm:text-[10px] ${
                      isCompleted ? 'text-emerald-300' : 'text-[#F5C542]'
                    }`}
                  >
                    {challenge.title}
                  </span>

                  {!isUnlocked && (
                    <span className="mt-0.5 inline-flex items-center gap-1 text-[9px] text-slate-400 sm:text-[10px]">
                      <Lock className="h-2.5 w-2.5" /> Locked
                    </span>
                  )}
                </button>

                {/* Cercle numéroté centré sur le sommet du zigzag */}
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={handlePick}
                  style={{ left: `${pos.x}%` }}
                  aria-label={`Ouvrir Challenge ${challenge.id}`}
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 text-[10px] font-bold tabular-nums transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] sm:h-9 sm:w-9 sm:text-xs ${
                    isCompleted
                      ? 'border-emerald-400 bg-emerald-600 text-white shadow-[0_0_16px_rgba(74,222,128,0.55)] cursor-pointer'
                      : isNext
                        ? 'border-[#FDE047] bg-[#DC2626] text-white shadow-[0_0_20px_rgba(245,197,66,0.55)] scale-105 cursor-pointer'
                        : isUnlocked
                          ? 'border-[#DC2626] bg-[#101C3E] text-white hover:bg-[#DC2626] cursor-pointer'
                          : 'border-[#991B1B]/75 bg-[#09142E] text-slate-300 cursor-not-allowed'
                  }`}
                >
                  {isCompleted ? <Check className="h-4 w-4" strokeWidth={3} /> : challenge.id}
                </button>
              </div>
            );
          })}

          {/* Coffre au trésor en bas à gauche */}
          <div
            className="absolute"
            style={{ left: '20%', top: `${(161 / SVG_HEIGHT) * 100}%`, transform: 'translate(-50%, -50%)' }}
          >
            <motion.div
              animate={hasArrivedAtTreasure ? { y: [0, -8, 0], scale: [1, 1.12, 1] } : { y: 0, scale: 1 }}
              transition={hasArrivedAtTreasure ? { duration: 0.8, ease: 'easeOut' } : { duration: 0.2 }}
              className={hasArrivedAtTreasure ? 'drop-shadow-[0_0_22px_rgba(245,197,66,0.9)]' : ''}
            >
              <TreasureChestIllustration
                isOpen={hasArrivedAtTreasure}
                className="h-14 w-16 drop-shadow-[0_10px_22px_rgba(0,0,0,0.7)] sm:h-16 sm:w-20"
              />
            </motion.div>
          </div>
        </div>

        {typeof document !== 'undefined' && createPortal(
          <AnimatePresence>
            {showVictoryAnimation && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="treasure-victory-title"
                className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center overflow-hidden bg-[#030817]/95 px-5 py-10 text-center backdrop-blur-md"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,197,66,0.2)_0%,rgba(9,20,46,0.25)_42%,transparent_72%)]" />
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F5C542]/50"
                  initial={{ opacity: 0, scale: 0.2 }}
                  animate={{ opacity: [0, 0.9, 0], scale: [0.2, 1.4, 2.4] }}
                  transition={{ duration: 1.5, delay: 0.35, ease: 'easeOut' }}
                />
                <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
                  <motion.div
                    className="rounded-full"
                    animate={isVictoryChestOpen
                      ? { y: [18, -8, 0], scale: [0.85, 1.12, 1] }
                      : { y: 18, scale: 0.85 }}
                    transition={{ duration: 0.75, ease: 'easeOut' }}
                  >
                    <TreasureChestIllustration
                      isOpen={isVictoryChestOpen}
                      className="h-52 w-60 drop-shadow-[0_0_36px_rgba(245,197,66,0.65)] sm:h-72 sm:w-80"
                    />
                  </motion.div>
                  <motion.h2
                    id="treasure-victory-title"
                    className="mt-4 font-display text-5xl font-black tracking-[0.12em] text-[#FDE047] drop-shadow-[0_0_22px_rgba(245,197,66,0.8)] sm:mt-6 sm:text-7xl"
                    initial={{ opacity: 0, y: 30, scale: 0.7 }}
                    animate={isVictoryChestOpen
                      ? { opacity: 1, y: 0, scale: [0.7, 1.12, 1] }
                      : { opacity: 0, y: 30, scale: 0.7 }}
                    transition={{ duration: 0.65, delay: isVictoryChestOpen ? 0.25 : 0, type: 'spring', stiffness: 180, damping: 14 }}
                  >
                    YOU WIN!
                  </motion.h2>
                  <motion.p
                    className="mt-3 text-base font-semibold text-white sm:text-xl"
                    initial={{ opacity: 0, y: 10 }}
                    animate={isVictoryChestOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{ duration: 0.45, delay: isVictoryChestOpen ? 0.55 : 0 }}
                  >
                    You found Barbe-Rouillée’s treasure!
                  </motion.p>
                  <motion.button
                    type="button"
                    autoFocus
                    onClick={() => setShowVictoryAnimation(false)}
                    className="mt-8 min-h-12 rounded-full bg-[#F5C542] px-8 py-3 text-sm font-black uppercase tracking-wider text-[#07132E] shadow-[0_8px_28px_rgba(245,197,66,0.35)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70"
                    initial={{ opacity: 0, y: 12 }}
                    animate={isVictoryChestOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                    transition={{ duration: 0.4, delay: isVictoryChestOpen ? 0.9 : 0 }}
                  >
                    Continue
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

        {/* ── Bouton CTA principal + Pied de page ── */}
        <div className="mt-1 flex flex-col items-center gap-1 pb-1 sm:mt-2">
          <button
            type="button"
            disabled={isAllCompleted}
            onClick={() => {
              soundEngine.play('stepUnlock');
              onPrimaryCta();
            }}
            className="flex min-h-[42px] w-full max-w-[280px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#E11D48] to-[#B91C1C] px-6 text-xs font-black tracking-widest text-white shadow-[0_10px_28px_rgba(220,38,38,0.5)] transition-all hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] disabled:cursor-default disabled:bg-emerald-700 disabled:shadow-none sm:max-w-xs sm:text-sm"
          >
            {isAllCompleted && <Sparkles className="h-4 w-4" />}
            {isAllCompleted
              ? 'HUNT COMPLETE'
              : completedIds.length
                ? `CONTINUE — CHALLENGE ${nextRecommendedId}`
                : 'JOIN THE ADVENTURE'}
          </button>

         
        </div>
      </div>
    </section>
  );
}