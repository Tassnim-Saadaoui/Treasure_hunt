import { useEffect, useRef, useState } from 'react';
import { Expand, Film, Package, PackageOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { DRONE_ACCESS_CODE } from '../../../../data/challenges';
import gerardParrot from '../../challenge6/puzzle/Gemini_Generated_Image_r25m58r25m58r25m-removebg-preview_057ac7c0 (1).png';
import parrotWingsUp from '../../challenge6/puzzle/parrot_wings_up_1795783109658.jpg';
import parrotWingsDown from '../../challenge6/puzzle/parrot_wings_down_1795783111213.jpg';
import issatSousseBackground from '../../challenge3/images/issatSousse.jpeg';
import deliveryDrone from '../../challenge3/images/drone.jpeg';
import { removeWhiteBackgroundFromEdges } from '../../../../utils/transparentSprite';

interface DroneSceneProps {
  canRevealAccessCode?: boolean;
  isAccessCodeRevealed?: boolean;
  onAccessCodeReveal?: () => void;
  staticChallengeScene?: boolean;
}

export function DroneScene({
  canRevealAccessCode = false,
  isAccessCodeRevealed = false,
  onAccessCodeReveal,
  staticChallengeScene = false,
}: DroneSceneProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [fullscreenMessage, setFullscreenMessage] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasParrotSettled, setHasParrotSettled] = useState(false);
  const [hasDroneLanded, setHasDroneLanded] = useState(false);
  const [isDecoyCrateOpen, setIsDecoyCrateOpen] = useState(false);
  const [inspectedBeachItem, setInspectedBeachItem] = useState<string | null>(null);
  const [sceneSprites, setSceneSprites] = useState<{ up: string; down: string; drone: string } | null>(null);
  const [areWingsRaised, setAreWingsRaised] = useState(true);

  useEffect(() => {
    const updateFullscreen = () => setIsFullscreen(document.fullscreenElement === sceneRef.current);
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      removeWhiteBackgroundFromEdges(parrotWingsUp, 640),
      removeWhiteBackgroundFromEdges(parrotWingsDown, 640),
      removeWhiteBackgroundFromEdges(deliveryDrone, 640),
    ]).then(([up, down, drone]) => {
      if (!cancelled) setSceneSprites({ up, down, drone });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!sceneSprites || hasParrotSettled || staticChallengeScene) return;
    const intervalId = window.setInterval(
      () => setAreWingsRaised((raised) => !raised),
      180
    );
    return () => window.clearInterval(intervalId);
  }, [hasParrotSettled, sceneSprites, staticChallengeScene]);

  const toggleFullscreen = async () => {
    const scene = sceneRef.current;
    if (!scene) return;
    setFullscreenMessage(null);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (scene.requestFullscreen) await scene.requestFullscreen();
      else setFullscreenMessage('Fullscreen is not supported.');
    } catch {
      setFullscreenMessage('Could not enable fullscreen on this device.');
    }
  };

  return (
    <section aria-labelledby="drone-scene-title" className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 id="drone-scene-title" className="text-sm font-bold text-white sm:text-base">
          Observe the scene
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-cyan-950/60 px-2.5 py-1 text-[0.65rem] font-semibold text-cyan-100">
          <Film className="h-3.5 w-3.5" aria-hidden="true" />
          Animated scene
        </span>
      </div>

      <div
        ref={sceneRef}
        className={`relative w-full shrink-0 overflow-hidden rounded-2xl border border-[#078bff]/50 bg-[#071631] shadow-[0_0_18px_rgba(0,137,255,0.17)] ${
          isFullscreen ? 'rounded-none' : ''
        }`}
        style={{
          height: isFullscreen ? '100vh' : 'clamp(220px, 40vw, 310px)',
          width: isFullscreen ? '100vw' : undefined,
        }}
      >
        <img
          src={canRevealAccessCode && !staticChallengeScene ? '/issatso-island.jpeg' : issatSousseBackground}
          alt={canRevealAccessCode && !staticChallengeScene
            ? 'ISSATSo campus on a floating island surrounded by the sea'
            : 'ISSATSo campus in Sousse during a rainstorm, with a helipad marked H'}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            canRevealAccessCode
              ? 'bg-gradient-to-b from-[#061535]/10 via-transparent to-[#061535]/35'
              : 'bg-gradient-to-b from-[#061535]/5 via-transparent to-[#061535]/10'
          }`}
        />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
          {Array.from({ length: 24 }, (_, index) => (
            <motion.span
              key={index}
              style={{
                position: 'absolute',
                top: 0,
                left: `${(index * 41) % 100}%`,
                height: `${12 + (index % 3) * 5}px`,
                width: '1.5px',
                borderRadius: '999px',
                backgroundColor: 'rgba(224, 242, 254, 0.48)',
                boxShadow: '0 0 3px rgba(186, 230, 253, 0.35)',
              }}
              initial={{ y: '-8vh', opacity: 0 }}
              animate={{ y: '100vh', x: -12, opacity: [0, 0.55, 0] }}
              transition={{
                duration: 1.7 + (index % 6) * 0.2,
                delay: (index % 9) * -0.24,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          ))}
        </div>

        {(!canRevealAccessCode || staticChallengeScene) && (
          <motion.img
            src={sceneSprites?.drone ?? deliveryDrone}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute z-10 drop-shadow-[0_5px_8px_rgba(0,0,0,0.65)]"
            style={{ width: 'clamp(76px, 18%, 120px)' }}
            initial={staticChallengeScene
              ? { left: '15%', top: '49%', opacity: 1, scale: 1, rotate: 0 }
              : { left: '69%', top: '42%', opacity: 0, scale: 0.75, rotate: -5 }}
            animate={staticChallengeScene
              ? { left: '15%', top: '49%', opacity: 1, scale: 1, rotate: 0 }
              : hasDroneLanded
              ? { left: '15%', top: '49%', opacity: 1, scale: 1, rotate: 0 }
              : {
                  left: ['69%', '46%', '15%'],
                  top: ['42%', '30%', '49%'],
                  opacity: [0, 1, 1],
                  scale: [0.75, 1, 1],
                  rotate: [-5, 4, 0],
                }}
            transition={staticChallengeScene || hasDroneLanded ? { duration: 0 } : { duration: 6, ease: 'easeInOut' }}
            onAnimationComplete={() => {
              if (!staticChallengeScene) setHasDroneLanded(true);
            }}
          />
        )}
        <motion.img
          src={staticChallengeScene
            ? gerardParrot
            : sceneSprites ? (areWingsRaised ? sceneSprites.up : sceneSprites.down) : gerardParrot}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute z-10 drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]"
          style={{ width: '72px' }}
          initial={staticChallengeScene
            ? { left: '70%', top: '2%', y: 0, rotate: 0, opacity: 1 }
            : canRevealAccessCode
            ? { left: '8%', top: '28%', y: 0, rotate: -8 }
            : { left: '0%', top: '48%', y: 0, rotate: -8, opacity: 0 }}
          animate={staticChallengeScene
            ? { left: '70%', top: '2%', y: 0, rotate: 0, opacity: 1 }
            : hasParrotSettled
            ? canRevealAccessCode
              ? { left: '70%', top: '16%', y: 0, rotate: 0 }
              : { left: '70%', top: '-2%', y: 0, rotate: 0, opacity: 1 }
            : canRevealAccessCode
              ? {
                  left: ['8%', '40%', '70%'],
                  top: ['28%', '7%', '16%'],
                  y: [0, -10, 0],
                  rotate: [-8, 8, -3],
                }
              : {
                  left: ['0%', '35%', '70%'],
                  top: ['48%', '32%', '-2%'],
                  y: [0, -7, 0],
                  rotate: [-8, 8, 0],
                  opacity: [0, 1, 1],
                }}
          transition={staticChallengeScene || hasParrotSettled
            ? { duration: 0 }
            : { duration: canRevealAccessCode ? 5 : 6, ease: 'easeInOut' }}
          onAnimationComplete={() => {
            if (!staticChallengeScene && !hasParrotSettled) {
              setAreWingsRaised(true);
              setHasParrotSettled(true);
            }
          }}
        />

        {canRevealAccessCode && !isAccessCodeRevealed && (
          <button
            type="button"
            onClick={onAccessCodeReveal}
            aria-label={isAccessCodeRevealed
              ? 'Delivery code recovered from the parcel label.'
              : 'Inspect the delivery parcel label.'}
            aria-expanded={isAccessCodeRevealed}
            className="absolute z-20 cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            style={staticChallengeScene
              ? { left: '18%', top: '60%', width: '13%', height: '17%' }
              : { left: '29%', top: '39%', width: '15%', height: '25%' }}
          />
        )}
        {canRevealAccessCode && isAccessCodeRevealed && (
          <div
            className="absolute z-20 flex min-h-10 w-[clamp(58px,12%,84px)] flex-col items-center justify-center rounded-lg border-2 border-amber-200 bg-[#fff3c4] px-1 py-1 text-center text-[#3b2700] shadow-[0_4px_14px_rgba(0,0,0,0.55)]"
            style={staticChallengeScene ? { left: '18%', top: '61%' } : { left: '29%', top: '39%', width: 'clamp(76px,20%,140px)' }}
            role="status"
            aria-label={`Delivery code: ${DRONE_ACCESS_CODE}`}
          >
            <span className="text-[8px] font-bold uppercase tracking-widest">Console code</span>
            <span className="font-mono text-lg font-black leading-none">{DRONE_ACCESS_CODE}</span>
          </div>
        )}
        {staticChallengeScene && (
          <>
            {[
              { id: 'bottle', label: 'Inspect the bottle in the surf', left: '30%', top: '82%', clue: 'Only a waterlogged note. No code here.' },
              { id: 'barrel', label: 'Inspect the barrel on the beach', left: '49%', top: '87%', clue: 'An empty barrel, washed in with the tide.' },
              { id: 'crate', label: 'Inspect the crate in the water', left: '84%', top: '70%', clue: 'The crate is sealed and has no readable label.' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                onClick={() => setInspectedBeachItem(item.clue)}
                className="absolute z-20 h-9 w-9 rounded-full border border-white/10 bg-white/[0.02] hover:border-amber-200/70 hover:bg-amber-200/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                style={{ left: item.left, top: item.top }}
              />
            ))}
            {inspectedBeachItem && (
              <div className="absolute bottom-12 left-1/2 z-20 w-[min(82%,320px)] -translate-x-1/2 rounded-xl border border-white/20 bg-[#071631]/95 px-3 py-2 text-center text-xs text-white shadow-xl" role="status">
                {inspectedBeachItem}
                <button type="button" onClick={() => setInspectedBeachItem(null)} className="ml-2 font-bold text-amber-200">×</button>
              </div>
            )}
          </>
        )}
        {canRevealAccessCode && !staticChallengeScene && (
          <div className="absolute left-[73%] top-[58%] z-20">
            <motion.button
              type="button"
              onClick={() => setIsDecoyCrateOpen((open) => !open)}
              aria-label={isDecoyCrateOpen ? 'Close the spare supply crate' : 'Inspect the spare supply crate'}
              aria-expanded={isDecoyCrateOpen}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-amber-200/70 bg-amber-900/80 text-amber-200 shadow-md transition hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-100"
              whileTap={{ scale: 0.9 }}
            >
              {isDecoyCrateOpen
                ? <PackageOpen className="h-6 w-6" aria-hidden="true" />
                : <Package className="h-6 w-6" aria-hidden="true" />}
            </motion.button>
            {isDecoyCrateOpen && (
              <motion.div
                className="absolute bottom-full left-1/2 mb-2 w-[clamp(120px,34vw,180px)] -translate-x-1/2 rounded-xl border border-amber-200/60 bg-[#071631]/95 px-3 py-2 text-center shadow-xl backdrop-blur"
                initial={{ opacity: 0, scale: 0.85, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                role="status"
              >
                <p className="text-[0.6rem] font-bold uppercase tracking-wider text-amber-200">Spare supplies</p>
                <p className="mt-1 text-xs text-white">A loose feather and a few palm leaves.</p>
              </motion.div>
            )}
          </div>
        )}

        <span className="pointer-events-none absolute left-2 top-2 z-10 rounded-full border border-white/15 bg-[#061535]/75 px-2.5 py-1 text-[0.6rem] font-semibold text-white/90 backdrop-blur">
          ISSATSo Island · Sousse
        </span>
        {canRevealAccessCode && (
          <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded-full border border-[#F5C542]/40 bg-[#061535]/85 px-2.5 py-1 text-[0.65rem] font-semibold text-[#FDE68A] backdrop-blur">
            {isAccessCodeRevealed ? 'Delivery code recovered' : 'Inspect the parcel label'}
          </span>
        )}
        <button
          type="button"
          onClick={() => void toggleFullscreen()}
          className="absolute bottom-2 right-2 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-[#061535]/75 text-white shadow-lg backdrop-blur transition hover:bg-[#087cf0]"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'View scene in fullscreen'}
        >
          <Expand className="h-4 w-4" />
        </button>
      </div>
      {fullscreenMessage && <p className="text-xs text-amber-200" role="status">{fullscreenMessage}</p>}
    </section>
  );
}
