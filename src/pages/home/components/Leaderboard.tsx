import { useCallback, useEffect, useState } from 'react';
import {
  fetchLeaderboard,
  PlayerAuthError,
  type LeaderboardEntry,
} from '../../../infrastructure/persistence/PlayerAuthClient';

function formatElapsedTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function Leaderboard() {
  const [players, setPlayers] = useState<LeaderboardEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadLeaderboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setPlayers(await fetchLeaderboard());
    } catch (requestError) {
      setError(
        requestError instanceof PlayerAuthError
          ? requestError.message
          : 'Could not load the leaderboard. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  return (
    <section
      aria-labelledby="leaderboard-title"
      className="mt-6 rounded-3xl border border-white/10 bg-[#0A1B42] p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#F5C542]">Final results</p>
          <h2 id="leaderboard-title" className="mt-1 text-xl font-bold text-white">
            Leaderboard
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Score first, then fastest total time.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadLeaderboard()}
          disabled={isLoading}
          className="min-h-[40px] rounded-xl border border-white/15 bg-[#051029] px-3 text-xs font-semibold text-slate-200 hover:border-[#F5C542]/60 hover:text-[#F5C542] disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-400/40 bg-red-950/50 px-3 py-2 text-sm text-red-100">
          {error}
        </p>
      )}
      {isLoading ? (
        <p role="status" className="mt-4 text-sm text-slate-300">Loading rankings…</p>
      ) : players.length === 0 && !error ? (
        <p className="mt-4 text-sm text-slate-300">No completed games yet.</p>
      ) : (
        <ol className="mt-4 divide-y divide-white/10">
          {players.map((player, index) => (
            <li
              key={player.id}
              className="grid grid-cols-[2rem_minmax(0,1fr)_auto_auto] items-center gap-3 py-3 text-sm"
            >
              <span className="font-mono font-bold text-[#F5C542]">#{index + 1}</span>
              <span className="truncate font-semibold text-white">{player.nickname}</span>
              <span className="font-mono font-bold tabular-nums text-white">{player.score} pts</span>
              <span className="font-mono tabular-nums text-slate-300">
                {formatElapsedTime(player.elapsed_seconds)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
