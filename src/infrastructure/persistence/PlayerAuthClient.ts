import type { ChallengeId, HuntProgressState } from '../../domain/hunt/types';

export interface PlayerRecord {
  id: string;
  nickname: string;
  avatar: string;
  score: number;
  game_started_at: string;
  game_finished_at: string | null;
  elapsed_seconds: number | null;
  timed_out_challenges: number[];
  zero_score_challenges: number[];
  current_challenge: number;
  completed_challenges: number;
  created_at: string;
}

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  score: number;
  elapsed_seconds: number;
  game_finished_at: string;
}

export interface ChallengeRules {
  id: ChallengeId;
  score: number;
  time: number;
}

export interface TreasureHuntStatus {
  treasureFound: boolean;
  winnerName: string | null;
}

export interface PlayerAuthResult {
  player: PlayerRecord;
  progress: HuntProgressState;
}

export class PlayerAuthError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = 'PlayerAuthError';
  }
}

let activeNickname: string | null = null;
const PLAYER_SESSION_KEY = 'nateg_player_session_v1';

export interface SavedPlayerCredentials {
  nickname: string;
  avatar: string;
}

export function getSavedPlayerCredentials(): SavedPlayerCredentials | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(PLAYER_SESSION_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Partial<SavedPlayerCredentials>;
    if (
      typeof saved.nickname !== 'string' ||
      saved.nickname.length < 2 ||
      saved.nickname.length > 20 ||
      !/^[\p{L}\p{N} _-]+$/u.test(saved.nickname) ||
      typeof saved.avatar !== 'string' ||
      !/^avatar[1-8]\.jpg$/.test(saved.avatar)
    ) {
      return null;
    }
    return { nickname: saved.nickname, avatar: saved.avatar };
  } catch {
    return null;
  }
}

function normalizeChallengeIds(ids: number[] | null | undefined): ChallengeId[] {
  return Array.isArray(ids)
    ? [...new Set(ids.filter((id): id is ChallengeId =>
      Number.isInteger(id) && id >= 1 && id <= 6
    ))].sort((a, b) => a - b)
    : [];
}

function getFunctionConfig(): { url: string; apiKey: string } {
  const projectUrl = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const apiKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!projectUrl || !apiKey) {
    throw new PlayerAuthError(
      'Player login is not configured. Set the Supabase URL and public anon key, then deploy the player-auth function.',
      0
    );
  }
  return { url: `${projectUrl}/functions/v1/player-auth`, apiKey };
}

export function getAvatarPublicUrl(filename: string): string {
  if (!/^avatar[1-8]\.jpg$/.test(filename)) return '';
  const projectUrl = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
  return projectUrl
    ? `${projectUrl}/storage/v1/object/public/Avatars/${encodeURIComponent(filename)}`
    : '';
}

async function post(body: Record<string, unknown>): Promise<unknown> {
  const { url, apiKey } = getFunctionConfig();
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: apiKey },
      body: JSON.stringify(body),
    });
  } catch {
    throw new PlayerAuthError('Could not reach the login service. Check your connection and try again.', 0);
  }

  const payload = (await response.json().catch(() => null)) as { error?: unknown } | null;
  if (!response.ok) {
    const message = typeof payload?.error === 'string'
      ? payload.error
      : 'The login service returned an unexpected response.';
    throw new PlayerAuthError(message, response.status);
  }
  return payload;
}

function toProgress(player: PlayerRecord): HuntProgressState {
  const storedCompletedCount = Number.isFinite(player.completed_challenges)
    ? Math.floor(player.completed_challenges)
    : 0;
  const completedCount = Math.max(0, Math.min(6, storedCompletedCount));
  const currentChallenge = Number.isFinite(player.current_challenge)
    ? Math.floor(player.current_challenge)
    : 1;
  const currentChallengeProgress = Math.max(0, Math.min(6, currentChallenge - 1));
  const restoredCount = Math.max(completedCount, currentChallengeProgress);
  const completedIds = Array.from(
    { length: restoredCount },
    (_, index) => index + 1 as ChallengeId
  );
  const gameStartedAt = Date.parse(player.game_started_at);
  const createdAt = Date.parse(player.created_at);
  const startedAt = Number.isFinite(gameStartedAt)
    ? gameStartedAt
    : Number.isFinite(createdAt)
      ? createdAt
      : Date.now();
  const gameFinishedAt = player.game_finished_at ? Date.parse(player.game_finished_at) : NaN;

  return {
    profile: {
      explorerName: player.nickname,
      teamName: player.nickname,
      specialty: 'Backend',
      joinedAt: startedAt,
      avatar: player.avatar,
    },
    completedIds,
    timedOutIds: normalizeChallengeIds(player.timed_out_challenges),
    zeroScoreIds: normalizeChallengeIds(player.zero_score_challenges),
    hintsUsedByChallenge: {},
    startedAt,
    completedAt: Number.isFinite(gameFinishedAt) ? gameFinishedAt : null,
    soundEnabled: true,
  };
}

export async function authenticatePlayer(input: {
  nickname: string;
  avatar: string;
}): Promise<PlayerAuthResult> {
  const payload = await post({ action: 'authenticate', ...input }) as {
    player?: PlayerRecord;
  } | null;
  if (!payload?.player) {
    throw new PlayerAuthError('The login service returned incomplete player data.', 502);
  }
  try {
    window.localStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify(input));
  } catch {
    throw new PlayerAuthError(
      'Could not remember your player on this device. Enable browser storage and try again.',
      0
    );
  }
  activeNickname = input.nickname;
  return { player: payload.player, progress: toProgress(payload.player) };
}

export async function savePlayerProgress(progress: HuntProgressState): Promise<void> {
  if (!activeNickname) return;
  await post({
    action: 'saveProgress',
    nickname: activeNickname,
    progress,
  });
}

export async function submitChallenge1Answer(answer: string): Promise<boolean> {
  if (!activeNickname) {
    throw new PlayerAuthError('Sign in before submitting a challenge answer.', 401);
  }

  const payload = await post({
    action: 'submitChallenge1',
    nickname: activeNickname,
    answer,
  }) as { isCorrect?: boolean } | null;
  if (typeof payload?.isCorrect !== 'boolean') {
    throw new PlayerAuthError('The challenge service returned incomplete player data.', 502);
  }
  return payload.isCorrect;
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const payload = await post({ action: 'leaderboard' }) as {
    players?: LeaderboardEntry[];
  } | null;
  if (!Array.isArray(payload?.players)) {
    throw new PlayerAuthError('The leaderboard service returned incomplete data.', 502);
  }
  return payload.players;
}

export async function fetchTreasureHuntStatus(): Promise<TreasureHuntStatus> {
  const payload = await post({ action: 'treasureStatus' }) as {
    treasureFound?: unknown;
    winnerName?: unknown;
  } | null;
  const treasureFound = payload?.treasureFound;
  const winnerName = payload?.winnerName;
  if (
    typeof treasureFound !== 'boolean' ||
    (winnerName !== null && typeof winnerName !== 'string') ||
    (treasureFound && (typeof winnerName !== 'string' || !winnerName.trim()))
  ) {
    throw new PlayerAuthError('The game status service returned incomplete data.', 502);
  }
  return { treasureFound, winnerName };
}

export async function fetchChallengeRules(): Promise<ChallengeRules[]> {
  const payload = await post({ action: 'challengeRules' }) as {
    challenges?: ChallengeRules[];
  } | null;
  const rules = payload?.challenges;
  if (
    !Array.isArray(rules) ||
    rules.length !== 6 ||
    rules.some((rule) =>
      !Number.isInteger(rule.id) ||
      rule.id < 1 ||
      rule.id > 6 ||
      !Number.isFinite(rule.score) ||
      !Number.isFinite(rule.time) ||
      rule.time <= 0
    )
  ) {
    throw new PlayerAuthError(
      'Challenge rules are unavailable. Apply the challenge-score migration and deploy the latest player-auth function.',
      502
    );
  }
  return rules;
}
