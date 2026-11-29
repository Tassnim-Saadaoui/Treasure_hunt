alter table public.players
  add column if not exists game_started_at timestamptz not null default now(),
  add column if not exists game_finished_at timestamptz,
  add column if not exists elapsed_seconds integer check (elapsed_seconds >= 0),
  add column if not exists timed_out_challenges integer[] not null default '{}'::integer[];

create index if not exists players_completed_ranking_idx
  on public.players (score desc, elapsed_seconds asc, game_finished_at asc)
  where game_finished_at is not null;
