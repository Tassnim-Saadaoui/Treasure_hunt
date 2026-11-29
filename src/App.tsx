/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTreasureHuntState } from './hooks/useTreasureHuntState';
import { huntProgressRepository } from './infrastructure/persistence/LocalStorageHuntProgressRepository';
import {
  authenticatePlayer,
  fetchChallengeRules,
  getSavedPlayerCredentials,
  getAvatarPublicUrl,
  PlayerAuthError,
  type ChallengeRules,
  type PlayerAuthResult,
  type PlayerRecord,
} from './infrastructure/persistence/PlayerAuthClient';
import { useAppRouter } from './lib/router/useAppRouter';
import type { ChallengeId } from './domain/hunt/types';
import { HomePage } from './pages/home/page';
import { AdventureIntro } from './pages/home/components/AdventureIntro';
import { DroneDeliveryTransition } from './pages/home/components/DroneDeliveryTransition';
import { ChatbotParadoxTransition } from './pages/home/components/ChatbotParadoxTransition';
import { ChallengePages } from './pages/challenges/page';
import type { VoyageTransition } from './pages/home/components/TreasureTrailMap';
import { PlayerAuthPage } from './pages/Login/Page';
import { UserRound } from 'lucide-react';

function getLastVisitedRoute(playerId: string): string | null {
  try {
    const path = window.localStorage.getItem(`nateg_last_route_${playerId}`);
    return path === '/map' || /^\/challenges\/[1-6]$/.test(path ?? '') ? path : null;
  } catch {
    return null;
  }
}

export default function App() {
  const { route, navigate } = useAppRouter();
  const [voyageTransition, setVoyageTransition] = useState<VoyageTransition | null>(null);
  const [isDroneEntryActive, setIsDroneEntryActive] = useState(false);
  const [isChatbotEntryActive, setIsChatbotEntryActive] = useState(false);
  const [authStatus, setAuthStatus] = useState<'restoring' | 'anonymous' | 'authenticated'>('restoring');
  const [player, setPlayer] = useState<PlayerRecord | null>(null);
  const [isAdventureIntroOpen, setIsAdventureIntroOpen] = useState(false);
  const [authRestoreError, setAuthRestoreError] = useState<string | null>(null);
  const [sessionPersistenceError, setSessionPersistenceError] = useState<string | null>(null);
  const [challengeRules, setChallengeRules] = useState<ChallengeRules[]>([]);
  const [challengeRulesError, setChallengeRulesError] = useState<string | null>(null);
  const {
    state,
    isHydrated,
    persistenceError,
    restoreProgress,
    nextRecommendedId,
    isAllCompleted,
    completeChallenge,
    completeChallengeWithoutScore,
    timeOutChallenge,
  } = useTreasureHuntState(huntProgressRepository, authStatus === 'authenticated');

  useEffect(() => {
    let isCurrent = true;
    const savedCredentials = getSavedPlayerCredentials();
    if (!savedCredentials) {
      setAuthStatus('anonymous');
      return () => {
        isCurrent = false;
      };
    }

    void authenticatePlayer(savedCredentials)
      .then((result) => {
        if (!isCurrent) return;
        restoreProgress(result.progress);
        setPlayer(result.player);
        setAuthStatus('authenticated');
        if (window.location.pathname === '/') {
          navigate(getLastVisitedRoute(result.player.id) ?? '/map', { silent: true });
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        setAuthRestoreError(
          error instanceof PlayerAuthError
            ? error.message
            : 'Could not restore your player session. Please sign in again.'
        );
        setAuthStatus('anonymous');
      });

    return () => {
      isCurrent = false;
    };
  }, [navigate, restoreProgress]);

  useEffect(() => {
    if (authStatus === 'restoring') return;
    if (authStatus === 'anonymous' && route.view !== 'login') {
      navigate('/', { silent: true });
    } else if (authStatus === 'authenticated' && route.view === 'login') {
      navigate('/map', { silent: true });
    }
  }, [authStatus, navigate, route.view]);

  const handleAuthenticated = useCallback((result: PlayerAuthResult) => {
    restoreProgress(result.progress);
    setPlayer(result.player);
    setAuthRestoreError(null);
    setAuthStatus('authenticated');
    navigate(getLastVisitedRoute(result.player.id) ?? '/map', { silent: true });
  }, [navigate, restoreProgress]);

  useEffect(() => {
    if (authStatus !== 'authenticated' || !player || route.path === '/') return;
    try {
      window.localStorage.setItem(`nateg_last_route_${player.id}`, route.path);
      setSessionPersistenceError(null);
    } catch {
      setSessionPersistenceError('Your current screen could not be saved on this device.');
    }
  }, [authStatus, player, route.path]);

  useEffect(() => {
    if (authStatus !== 'authenticated' || !player) {
      setIsAdventureIntroOpen(false);
      return;
    }

    try {
      setIsAdventureIntroOpen(
        window.localStorage.getItem(`nateg_adventure_intro_seen_v2_${player.id}`) !== 'true'
      );
    } catch {
      setSessionPersistenceError('The story intro preference could not be read on this device.');
      setIsAdventureIntroOpen(true);
    }
  }, [authStatus, player]);

  const handleStartAdventure = useCallback(() => {
    if (player) {
      try {
        window.localStorage.setItem(`nateg_adventure_intro_seen_v2_${player.id}`, 'true');
      } catch {
        setSessionPersistenceError('The story intro preference could not be saved on this device.');
      }
    }
    setIsAdventureIntroOpen(false);
    navigate('/map', { silent: true });
  }, [navigate, player]);

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    let isCurrent = true;
    void fetchChallengeRules()
      .then((rules) => {
        if (isCurrent) {
          setChallengeRules(rules);
          setChallengeRulesError(null);
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setChallengeRulesError(
            error instanceof PlayerAuthError
              ? error.message
              : 'Could not load challenge scores and time limits.'
          );
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [authStatus]);

  const handleSelectChallenge = useCallback((id: ChallengeId) => {
    if (id === 3) {
      setIsDroneEntryActive(true);
      return;
    }
    if (id === 5) {
      setIsChatbotEntryActive(true);
      return;
    }
    navigate(`/challenges/${id}`);
  }, [navigate]);

  const handlePrimaryTrailCta = useCallback(() => {
    if (isAllCompleted) return;
    handleSelectChallenge(nextRecommendedId);
  }, [handleSelectChallenge, isAllCompleted, nextRecommendedId]);

  useEffect(() => {
    if (!isDroneEntryActive) return;
    const timeoutId = window.setTimeout(() => {
      setIsDroneEntryActive(false);
      navigate('/challenges/3', { silent: true });
    }, 2400);
    return () => window.clearTimeout(timeoutId);
  }, [isDroneEntryActive, navigate]);

  useEffect(() => {
    if (!isChatbotEntryActive) return;
    const timeoutId = window.setTimeout(() => {
      setIsChatbotEntryActive(false);
      navigate('/challenges/5', { silent: true });
    }, 2700);
    return () => window.clearTimeout(timeoutId);
  }, [isChatbotEntryActive, navigate]);

  const handleVoyageToMap = useCallback((fromId: ChallengeId) => {
    setVoyageTransition({ fromId, toId: fromId === 6 ? 'treasure' : ((fromId + 1) as ChallengeId) });
    navigate('/map', { silent: true });
  }, [navigate]);

  const handleVoyageArrival = useCallback(() => {
    setVoyageTransition(null);
  }, []);

  if (authStatus === 'restoring' || (authStatus === 'authenticated' && !isHydrated)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#061535] p-6 text-center text-slate-300">
        <p role="status">Restoring your adventure…</p>
      </main>
    );
  }

  if (route.view === 'login') {
    return <PlayerAuthPage onAuthenticated={handleAuthenticated} initialError={authRestoreError} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#051029] text-slate-100">
      <DroneDeliveryTransition
        isActive={isDroneEntryActive}
      />
      <ChatbotParadoxTransition isActive={isChatbotEntryActive} />
      {player && (
        <AdventureIntro
          isOpen={isAdventureIntroOpen}
          playerName={player.nickname}
          onStart={handleStartAdventure}
        />
      )}
      <main className="flex-1 px-2 py-2 sm:px-6 sm:py-8 lg:px-10">
        <div className="mx-auto w-full max-w-[1200px]">
          {isHydrated && authStatus === 'authenticated' ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={route.path}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
              {persistenceError && (
                <p role="alert" className="mb-4 rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-100">
                  Progress could not be saved to your account: {persistenceError}
                </p>
              )}
              {sessionPersistenceError && (
                <p role="alert" className="mb-4 rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-100">
                  {sessionPersistenceError}
                </p>
              )}
              {challengeRulesError && (
                <p role="alert" className="mb-4 rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-100">
                  {challengeRulesError}
                </p>
              )}
              {route.view === 'home' && (
                <div>
                  {player && (
                    <section
                      aria-label="Player profile"
                      className="mb-2 flex items-center gap-2 rounded-xl border border-[#F5C542]/25 bg-[#0A1B42] p-2"
                    >
                      {getAvatarPublicUrl(player.avatar) ? (
                        <img
                          src={getAvatarPublicUrl(player.avatar)}
                          alt={`${player.nickname}'s avatar`}
                          className="h-10 w-10 rounded-lg border border-[#F5C542]/60 object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#F5C542]/60 bg-[#051029] text-[#F5C542]">
                          <UserRound className="h-5 w-5" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">{player.nickname}</p>
                        <p className="text-xs text-slate-300">
                          Score {challengeRules.length
                            ? challengeRules.reduce(
                              (total, rule) => total + (
                                state.completedIds.includes(rule.id) && !state.timedOutIds.includes(rule.id)
                                  && !state.zeroScoreIds.includes(rule.id)
                                  ? rule.score
                                  : 0
                              ),
                              0
                            )
                            : player.score} · Challenge {Math.min(6, nextRecommendedId)} · {state.completedIds.length}/6 completed
                        </p>
                      </div>
                    </section>
                  )}
                  <HomePage
                    completedIds={state.completedIds}
                    nextRecommendedId={nextRecommendedId}
                    maxUnlockedId={nextRecommendedId}
                    isAllCompleted={isAllCompleted}
                    voyageTransition={voyageTransition}
                    onVoyageArrival={handleVoyageArrival}
                    onSelectChallenge={handleSelectChallenge}
                    onPrimaryCta={handlePrimaryTrailCta}
                  />
                </div>
              )}

              {route.view === 'challenge' && player && (
                <ChallengePages
                  playerId={player.id}
                  challengeId={route.challengeId}
                  challengeRules={challengeRules}
                  completedIds={state.completedIds}
                  timedOutIds={state.timedOutIds}
                  zeroScoreIds={state.zeroScoreIds}
                  isUnlocked={
                    route.challengeId <= nextRecommendedId ||
                    state.completedIds.includes(route.challengeId)
                  }
                  onComplete={completeChallenge}
                  onCompleteWithoutScore={completeChallengeWithoutScore}
                  onTimeOut={timeOutChallenge}
                  onVoyageToMap={handleVoyageToMap}
                />
              )}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div
              role="status"
              className="rounded-2xl border border-white/10 bg-[#0A1B42] p-8 text-center text-slate-300"
            >
              Loading your expedition...
            </div>
          )}
        </div>
      </main>

    </div>
  );
}
