declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Promise<Response>): void;
};

interface PlayerRow {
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

interface ChallengeScoreRow {
  id: number;
  score: number;
}

interface PlayerProgress {
  profile: {
    explorerName: string;
    teamName: string;
    specialty: 'Backend';
    joinedAt: number;
    avatar: string;
  };
  completedIds: number[];
  timedOutIds: number[];
  zeroScoreIds: number[];
  hintsUsedByChallenge: Record<number, number>;
  startedAt: number | null;
  completedAt: number | null;
  soundEnabled: boolean;
}

interface TreasureHuntStatusRow {
  treasure_found: number;
  winner_name: string | null;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

class SupabaseRequestError extends Error {
  constructor(readonly status: number) {
    super(`Supabase request failed (${status}).`);
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

async function databaseRequest(path: string, init: RequestInit = {}): Promise<unknown> {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceRoleKey) throw new Error('Supabase server credentials are not configured.');

  const response = await fetch(`${url.replace(/\/+$/, '')}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
  if (!response.ok) throw new SupabaseRequestError(response.status);
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function normalizeNickname(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const nickname = value.normalize('NFKC').trim();
  return nickname.length >= 2 &&
    nickname.length <= 20 &&
    /^[\p{L}\p{N} _-]+$/u.test(nickname)
    ? nickname
    : null;
}

function normalizeChallengeAnswer(value: unknown): string | null {
  return typeof value === 'string'
    ? value.normalize('NFKC').trim().toLocaleLowerCase('fr-FR')
    : null;
}

function isValidAvatar(value: unknown): value is string {
  return typeof value === 'string' && /^avatar[1-8]\.jpg$/.test(value);
}

function toProgress(player: PlayerRow): PlayerProgress {
  const gameStartedAt = Date.parse(player.game_started_at);
  const joinedAt = Date.parse(player.created_at);
  const startedAt = Number.isFinite(gameStartedAt)
    ? gameStartedAt
    : Number.isFinite(joinedAt)
      ? joinedAt
      : Date.now();
  const gameFinishedAt = player.game_finished_at ? Date.parse(player.game_finished_at) : NaN;
  const storedCompletedCount = Number.isFinite(player.completed_challenges)
    ? Math.floor(player.completed_challenges)
    : 0;
  const completedCount = Math.max(0, Math.min(6, storedCompletedCount));
  const currentChallengeProgress = Number.isFinite(player.current_challenge)
    ? Math.max(0, Math.min(6, Math.floor(player.current_challenge) - 1))
    : 0;
  const restoredCount = Math.max(completedCount, currentChallengeProgress);
  return {
    profile: {
      explorerName: player.nickname,
      teamName: player.nickname,
      specialty: 'Backend',
      joinedAt: startedAt,
      avatar: player.avatar,
    },
    completedIds: Array.from({ length: restoredCount }, (_, index) => index + 1),
    timedOutIds: normalizeTimedOutIds(player.timed_out_challenges) ?? [],
    zeroScoreIds: normalizeTimedOutIds(player.zero_score_challenges) ?? [],
    hintsUsedByChallenge: {},
    startedAt,
    completedAt: Number.isFinite(gameFinishedAt) ? gameFinishedAt : null,
    soundEnabled: true,
  };
}

function databaseQuery(table: string, query: Record<string, string>): string {
  return `${table}?${new URLSearchParams(query).toString()}`;
}

async function findPlayer(nickname: string): Promise<PlayerRow | null> {
  const exactNicknamePattern = nickname.replace(/\\/g, '\\\\').replace(/_/g, '\\_');
  const rows = (await databaseRequest(
    databaseQuery('players', {
      select: 'id,nickname,avatar,score,game_started_at,game_finished_at,elapsed_seconds,timed_out_challenges,zero_score_challenges,current_challenge,completed_challenges,created_at',
      nickname: `ilike.${exactNicknamePattern}`,
      limit: '1',
    })
  )) as PlayerRow[];
  return rows[0] ?? null;
}

async function scoreForChallenges(challengeIds: number[]): Promise<number> {
  if (challengeIds.length === 0) return 0;
  const rows = (await databaseRequest(
    databaseQuery('challenge', {
      select: 'id,score',
      id: `in.(${challengeIds.join(',')})`,
    })
  )) as ChallengeScoreRow[];
  if (rows.length !== challengeIds.length) {
    throw new Error('One or more challenge score records are missing.');
  }
  return rows.reduce((total, challenge) => total + challenge.score, 0);
}

function playerResponse(player: PlayerRow): Response {
  return jsonResponse({ player, progress: toProgress(player) });
}

async function authenticate(body: Record<string, unknown>): Promise<Response> {
  const nickname = normalizeNickname(body.nickname);
  if (!nickname || !isValidAvatar(body.avatar)) {
    return jsonResponse(
      { error: 'Enter a username and choose one of the 8 avatars.' },
      400
    );
  }

  const existingPlayer = await findPlayer(nickname);
  if (existingPlayer) return playerResponse(existingPlayer);

  let inserted: PlayerRow[];
  try {
    inserted = (await databaseRequest('players', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        nickname,
        avatar: body.avatar,
        score: 0,
        current_challenge: 1,
        completed_challenges: 0,
      }),
    })) as PlayerRow[];
  } catch (error) {
    if (!(error instanceof SupabaseRequestError) || error.status !== 409) throw error;
    const registeredPlayer = await findPlayer(nickname);
    if (registeredPlayer) return playerResponse(registeredPlayer);
    throw error;
  }
  const player = inserted[0];
  if (!player) throw new Error('The player record could not be created.');
  return playerResponse(player);
}

function normalizeCompletedIds(value: unknown): number[] | null {
  if (!Array.isArray(value) || value.length > 6) return null;
  const completedIds = value as unknown[];
  if (completedIds.some((id, index) => id !== index + 1)) return null;
  return completedIds as number[];
}

function normalizeTimedOutIds(value: unknown): number[] | null {
  if (!Array.isArray(value) || value.length > 6) return null;
  const timedOutIds = value as unknown[];
  if (
    timedOutIds.some((id) => !Number.isInteger(id) || Number(id) < 1 || Number(id) > 6) ||
    new Set(timedOutIds).size !== timedOutIds.length
  ) {
    return null;
  }
  return timedOutIds as number[];
}

async function saveProgress(body: Record<string, unknown>): Promise<Response> {
  const nickname = normalizeNickname(body.nickname);
  if (!nickname) {
    return jsonResponse({ error: 'The username is invalid.' }, 400);
  }

  const player = await findPlayer(nickname);
  if (!player) {
    return jsonResponse({ error: 'The username is not registered.' }, 404);
  }

  const progress = body.progress as Partial<PlayerProgress> | null;
  const completedIds = normalizeCompletedIds(progress?.completedIds);
  const timedOutIds = normalizeTimedOutIds(progress?.timedOutIds ?? []);
  const zeroScoreIds = normalizeTimedOutIds(progress?.zeroScoreIds ?? []);
  if (
    !completedIds ||
    !timedOutIds ||
    !zeroScoreIds ||
    zeroScoreIds.some((id) => !completedIds.includes(id))
  ) {
    return jsonResponse({ error: 'The supplied challenge progression is invalid.' }, 400);
  }

  const completedCount = completedIds.length;
  const score = await scoreForChallenges(
    completedIds.filter((id) => !timedOutIds.includes(id) && !zeroScoreIds.includes(id))
  );
  const finishedAt = completedCount === 6 && !player.game_finished_at
    ? new Date().toISOString()
    : player.game_finished_at;
  const startedAt = Date.parse(player.game_started_at);
  const elapsedSeconds = finishedAt && Number.isFinite(startedAt)
    ? Math.max(0, Math.floor((Date.parse(finishedAt) - startedAt) / 1000))
    : player.elapsed_seconds;
  const updatedRows = (await databaseRequest(
    databaseQuery('players', { id: `eq.${player.id}` }),
    {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        current_challenge: Math.min(6, completedCount + 1),
        completed_challenges: completedCount,
        score,
        timed_out_challenges: timedOutIds,
        zero_score_challenges: zeroScoreIds,
        game_finished_at: finishedAt,
        elapsed_seconds: elapsedSeconds,
      }),
    }
  )) as PlayerRow[];
  const updatedPlayer = updatedRows[0];
  if (!updatedPlayer) throw new Error('The player progression could not be saved.');
  return playerResponse(updatedPlayer);
}

async function getLeaderboard(): Promise<Response> {
  const players = await databaseRequest(
    databaseQuery('players', {
      select: 'id,nickname,score,elapsed_seconds,game_finished_at',
      game_finished_at: 'not.is.null',
      elapsed_seconds: 'not.is.null',
      order: 'score.desc,elapsed_seconds.asc,game_finished_at.asc',
      limit: '10',
    })
  );
  return jsonResponse({ players });
}

async function getTreasureHuntStatus(): Promise<Response> {
  const rows = await databaseRequest(
    databaseQuery('treasure_hunt_status', {
      select: 'treasure_found,winner_name',
      id: 'eq.1',
      limit: '1',
    })
  ) as TreasureHuntStatusRow[];
  const status = rows[0];
  if (
    !status ||
    (status.treasure_found !== 0 && status.treasure_found !== 1) ||
    (status.winner_name !== null && typeof status.winner_name !== 'string') ||
    (status.treasure_found === 1 && !status.winner_name?.trim())
  ) {
    throw new Error('The treasure hunt status is missing or invalid.');
  }

  return jsonResponse({
    treasureFound: status.treasure_found === 1,
    winnerName: status.winner_name,
  });
}

async function getChallengeRules(): Promise<Response> {
  const challenges = await databaseRequest(
    databaseQuery('challenge', {
      select: 'id,score,time',
      order: 'id.asc',
    })
  );
  return jsonResponse({ challenges });
}

async function submitChallenge1(body: Record<string, unknown>): Promise<Response> {
  const nickname = normalizeNickname(body.nickname);
  if (!nickname) return jsonResponse({ error: 'The username is invalid.' }, 400);

  const player = await findPlayer(nickname);
  if (!player) return jsonResponse({ error: 'The username is not registered.' }, 404);

  return jsonResponse({
    isCorrect: normalizeChallengeAnswer(body.answer) === 'issatso-uav-log-0042',
  });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ error: 'A JSON request body is required.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'A valid JSON request body is required.' }, 400);
  }

  try {
    if (body.action === 'authenticate') return await authenticate(body);
    if (body.action === 'saveProgress') return await saveProgress(body);
    if (body.action === 'submitChallenge1') return await submitChallenge1(body);
    if (body.action === 'leaderboard') return await getLeaderboard();
    if (body.action === 'treasureStatus') return await getTreasureHuntStatus();
    if (body.action === 'challengeRules') return await getChallengeRules();
    return jsonResponse({ error: 'Unknown player action.' }, 400);
  } catch (error) {
    if (error instanceof SupabaseRequestError && error.status === 409) {
      return jsonResponse({ error: 'This username is already registered.' }, 409);
    }
    if (error instanceof SupabaseRequestError || error instanceof TypeError) {
      return jsonResponse({ error: 'The player service is temporarily unavailable. Please try again.' }, 503);
    }
    return jsonResponse({ error: 'The player service could not complete the request.' }, 500);
  }
});
