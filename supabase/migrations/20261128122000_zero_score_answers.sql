alter table public.players
  add column if not exists zero_score_challenges integer[] not null default '{}'::integer[];
