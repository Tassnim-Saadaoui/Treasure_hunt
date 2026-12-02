create table if not exists public.treasure_hunt_status (
  id smallint primary key default 1 check (id = 1),
  treasure_found smallint not null default 0 check (treasure_found in (0, 1)),
  winner_name text,
  updated_at timestamptz not null default now(),
  constraint treasure_hunt_status_winner_check check (
    (treasure_found = 0 and winner_name is null)
    or (treasure_found = 1 and nullif(btrim(winner_name), '') is not null)
  )
);

insert into public.treasure_hunt_status (id)
values (1)
on conflict (id) do nothing;

alter table public.treasure_hunt_status enable row level security;
revoke all on public.treasure_hunt_status from public, anon, authenticated;
grant select on public.treasure_hunt_status to service_role;
