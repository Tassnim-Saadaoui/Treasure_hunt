import { useEffect, useRef, useState } from 'react';
import { Clock3, Trophy } from 'lucide-react';
import type { ChallengeId } from '../../../domain/hunt/types';
import type { ChallengeRules } from '../../../infrastructure/persistence/PlayerAuthClient';

interface ChallengeStatusBarProps {
  playerId: string;
  challengeId: ChallengeId;
  completedIds: ChallengeId[];
  timedOutIds: ChallengeId[];
  zeroScoreIds: ChallengeId[];
  rules: ChallengeRules[];
  onTimeOut: (id: ChallengeId) => void;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

export function ChallengeStatusBar({
  playerId,
  challengeId,
  completedIds,
  timedOutIds,
  zeroScoreIds,
  rules,
  onTimeOut,
}: ChallengeStatusBarProps) {
  const challenge = rules.find((rule) => rule.id === challengeId);
  const [now, setNow] = useState(Date.now);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [timerStorageError, setTimerStorageError] = useState<string | null>(null);
  const isCompleted = completedIds.includes(challengeId);
  const isTimedOut = timedOutIds.includes(challengeId);
  const hasRecordedTimeOut = useRef(false);
  const storageKey = `nateg_challenge_started_at_${playerId}_${challengeId}`;

  useEffect(() => {
    hasRecordedTimeOut.current = false;
    if (!challenge) return;

    if (isCompleted || isTimedOut) {
      setStartedAt(null);
      try {
        window.localStorage.removeItem(storageKey);
        setTimerStorageError(null);
      } catch {
        setTimerStorageError('The saved challenge timer could not be cleared on this device.');
      }
      return;
    }

    let challengeStartedAt: number;
    try {
      const savedStartedAt = Number(window.localStorage.getItem(storageKey));
      challengeStartedAt = Number.isFinite(savedStartedAt) && savedStartedAt > 0
        ? savedStartedAt
        : Date.now();
      if (challengeStartedAt !== savedStartedAt) {
        window.localStorage.setItem(storageKey, String(challengeStartedAt));
      }
      setTimerStorageError(null);
    } catch {
      challengeStartedAt = Date.now();
      setTimerStorageError('The challenge timer cannot be saved on this device. Keep this page open.');
    }

    setNow(Date.now());
    setStartedAt(challengeStartedAt);
    const timerId = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timerId);
  }, [challenge, isCompleted, isTimedOut, storageKey]);

  const limitSeconds = challenge ? Math.round(challenge.time * 60) : 0;
  const elapsedSeconds = startedAt === null ? 0 : Math.floor((now - startedAt) / 1000);
  const remainingSeconds = !challenge || startedAt === null || isCompleted || isTimedOut
    ? limitSeconds
    : Math.max(0, limitSeconds - elapsedSeconds);
  const isTimeUp = startedAt !== null && !isCompleted && !isTimedOut && remainingSeconds === 0;
  const earnedScore = rules.reduce(
    (total, rule) => total + (
      completedIds.includes(rule.id) &&
      !timedOutIds.includes(rule.id) &&
      !zeroScoreIds.includes(rule.id)
        ? rule.score
        : 0
    ),
    0
  );

  useEffect(() => {
    if (!challenge || !isTimeUp || hasRecordedTimeOut.current) return;
    hasRecordedTimeOut.current = true;
    onTimeOut(challengeId);
  }, [challenge, challengeId, isTimeUp, onTimeOut]);

  if (!challenge) return null;

  return (
    <>
      <section
        aria-label={`Challenge ${challengeId} score and time`}
        className="mx-auto mb-3 flex w-full max-w-[760px] items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0A1B42] px-3 py-2"
      >
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <Trophy className="h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />
          <span className="text-slate-300">Current score</span>
          <strong className="font-mono tabular-nums text-white">{earnedScore} pts</strong>
        </div>
        <div
          role="timer"
          aria-live="off"
          className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-sm font-bold tabular-nums ${
            isTimeUp || isTimedOut
              ? 'border-red-400/40 bg-red-950/40 text-red-200'
              : 'border-cyan-300/20 bg-[#051029] text-white'
          }`}
        >
          <Clock3 className={`h-4 w-4 ${isTimeUp || isTimedOut ? 'text-red-300' : 'text-cyan-300'}`} aria-hidden="true" />
          <span>
            {isCompleted ? 'Completed' : isTimedOut || isTimeUp ? 'Time’s up' : formatTime(remainingSeconds)}
          </span>
        </div>
      </section>
      {timerStorageError && (
        <p role="alert" className="mx-auto mb-3 max-w-[760px] rounded-lg border border-amber-400/40 bg-amber-950/40 px-3 py-2 text-sm text-amber-100">
          {timerStorageError}
        </p>
      )}
    </>
  );
}
