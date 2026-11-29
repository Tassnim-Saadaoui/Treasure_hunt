import type { ChallengeId, ExplorerProfile, HuntProgressState } from './types';

export const CHALLENGE_IDS: readonly ChallengeId[] = [1, 2, 3, 4, 5, 6];

export function createInitialProgressState(): HuntProgressState {
  return {
    profile: null,
    completedIds: [],
    timedOutIds: [],
    zeroScoreIds: [],
    hintsUsedByChallenge: {},
    startedAt: null,
    completedAt: null,
    soundEnabled: true,
  };
}

export function normalizeProgressState(value: unknown): HuntProgressState {
  const initial = createInitialProgressState();
  if (!value || typeof value !== 'object') return initial;

  const candidate = value as Partial<HuntProgressState>;
  const completedIds = Array.isArray(candidate.completedIds)
    ? [...new Set(candidate.completedIds.filter(isChallengeId))].sort((a, b) => a - b)
    : [];
  const timedOutIds = Array.isArray(candidate.timedOutIds)
    ? [...new Set(candidate.timedOutIds.filter(isChallengeId))].sort((a, b) => a - b)
    : [];
  const zeroScoreIds = Array.isArray(candidate.zeroScoreIds)
    ? [...new Set(candidate.zeroScoreIds.filter(isChallengeId))].sort((a, b) => a - b)
    : [];
  const hintsUsedByChallenge: Record<number, number> = {};

  if (candidate.hintsUsedByChallenge && typeof candidate.hintsUsedByChallenge === 'object') {
    for (const [rawId, rawCount] of Object.entries(candidate.hintsUsedByChallenge)) {
      const id = Number(rawId);
      if (isChallengeId(id) && Number.isFinite(rawCount)) {
        hintsUsedByChallenge[id] = Math.max(0, Math.min(2, Math.floor(rawCount)));
      }
    }
  }

  return {
    profile: normalizeExplorerProfile(candidate.profile),
    completedIds,
    timedOutIds,
    zeroScoreIds,
    hintsUsedByChallenge,
    startedAt: isTimestamp(candidate.startedAt) ? candidate.startedAt : null,
    completedAt: isTimestamp(candidate.completedAt) ? candidate.completedAt : null,
    soundEnabled: typeof candidate.soundEnabled === 'boolean' ? candidate.soundEnabled : true,
  };
}

export function joinHunt(
  state: HuntProgressState,
  profile: Omit<ExplorerProfile, 'joinedAt'>,
  now = Date.now()
): HuntProgressState {
  return {
    ...state,
    profile: { ...profile, joinedAt: now },
    startedAt: state.startedAt ?? now,
  };
}

export function completeChallenge(
  state: HuntProgressState,
  id: ChallengeId,
  now = Date.now()
): HuntProgressState {
  const completedIds = state.completedIds.includes(id)
    ? state.completedIds
    : [...state.completedIds, id].sort((a, b) => a - b);
  const isComplete = completedIds.length === CHALLENGE_IDS.length;

  return {
    ...state,
    startedAt: state.startedAt ?? now,
    completedIds,
    completedAt: isComplete ? state.completedAt ?? now : state.completedAt,
  };
}

export function timeOutChallenge(state: HuntProgressState, id: ChallengeId): HuntProgressState {
  if (state.timedOutIds.includes(id)) return state;
  return {
    ...state,
    timedOutIds: [...state.timedOutIds, id].sort((a, b) => a - b),
  };
}

export function completeChallengeWithoutScore(
  state: HuntProgressState,
  id: ChallengeId,
  now = Date.now()
): HuntProgressState {
  const completedState = completeChallenge(state, id, now);
  if (completedState.zeroScoreIds.includes(id)) return completedState;
  return {
    ...completedState,
    zeroScoreIds: [...completedState.zeroScoreIds, id].sort((a, b) => a - b),
  };
}

export function recordHint(state: HuntProgressState, id: ChallengeId): HuntProgressState {
  const currentCount = state.hintsUsedByChallenge[id] ?? 0;
  return {
    ...state,
    hintsUsedByChallenge: {
      ...state.hintsUsedByChallenge,
      [id]: Math.min(2, currentCount + 1),
    },
  };
}

export function toggleSound(state: HuntProgressState): HuntProgressState {
  return { ...state, soundEnabled: !state.soundEnabled };
}

export function resetProgress(state: HuntProgressState): HuntProgressState {
  return { ...createInitialProgressState(), soundEnabled: state.soundEnabled };
}

export function getNextChallengeId(completedIds: readonly ChallengeId[]): ChallengeId {
  return CHALLENGE_IDS.find((id) => !completedIds.includes(id)) ?? CHALLENGE_IDS.at(-1)!;
}

export function areAllChallengesCompleted(completedIds: readonly ChallengeId[]): boolean {
  return CHALLENGE_IDS.every((id) => completedIds.includes(id));
}

function isChallengeId(value: unknown): value is ChallengeId {
  return typeof value === 'number' && CHALLENGE_IDS.includes(value as ChallengeId);
}

function isTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeExplorerProfile(value: unknown): ExplorerProfile | null {
  if (!value || typeof value !== 'object') return null;
  const profile = value as Partial<ExplorerProfile> & { specialty?: string };
  if (
    typeof profile.explorerName !== 'string' ||
    typeof profile.teamName !== 'string' ||
    !isTimestamp(profile.joinedAt)
  ) {
    return null;
  }

  const legacyRoles: Record<string, ExplorerProfile['specialty']> = {
    Navigation: 'Frontend',
    Engineering: 'Backend',
    Cryptography: 'QA / Testing',
    Strategy: 'DevOps',
  };
  const currentRoles: string[] = ['Frontend', 'Backend', 'DevOps', 'QA / Testing'];
  const specialtyValue = String(profile.specialty ?? '');
  const specialty = currentRoles.includes(specialtyValue)
    ? (specialtyValue as ExplorerProfile['specialty'])
    : legacyRoles[specialtyValue];

  return specialty ? { ...profile, specialty } as ExplorerProfile : null;
}
