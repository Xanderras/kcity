-- ============================================================
-- Kazou Stadspel — Supabase schema
-- Voer dit uit in de Supabase SQL Editor (of via de CLI).
-- ============================================================

-- Schoonmaken (handig tijdens ontwikkeling). Verwijder in productie.
drop table if exists public.submissions cascade;
drop table if exists public.points cascade;
drop table if exists public.teams cascade;
drop table if exists public.games cascade;

-- ---------- Spellen ----------
create table public.games (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  code        text not null unique,
  status      text not null default 'lobby' check (status in ('lobby', 'active', 'finished')),
  created_at  timestamptz not null default now()
);

-- ---------- Teams ----------
create table public.teams (
  id          uuid primary key default gen_random_uuid(),
  game_id     uuid not null references public.games(id) on delete cascade,
  name        text not null,
  score       integer not null default 0,
  last_lat    double precision,
  last_lng    double precision,
  last_seen   timestamptz,
  created_at  timestamptz not null default now(),
  unique (game_id, name)
);

-- ---------- Punten / opdrachten ----------
create table public.points (
  id              uuid primary key default gen_random_uuid(),
  game_id         uuid not null references public.games(id) on delete cascade,
  name            text not null,
  lat             double precision not null,
  lng             double precision not null,
  radius_m        integer not null default 20,
  task_type       text not null check (task_type in ('photo', 'video', 'question')),
  task_prompt     text not null,
  correct_answer  text,
  points          integer not null default 10
);

-- ---------- Inzendingen ----------
create table public.submissions (
  id              uuid primary key default gen_random_uuid(),
  team_id         uuid not null references public.teams(id) on delete cascade,
  point_id        uuid not null references public.points(id) on delete cascade,
  type            text not null check (type in ('photo', 'video', 'question')),
  text_answer     text,
  media_url       text,
  status          text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  awarded_points  integer not null default 0,
  created_at      timestamptz not null default now(),
  -- Eén inzending per team per punt (laatste overschrijft via upsert).
  unique (team_id, point_id)
);

-- Indexen voor snelle lookups.
create index on public.teams (game_id);
create index on public.points (game_id);
create index on public.submissions (team_id);
create index on public.submissions (point_id);

-- ---------- Realtime ----------
-- Zorg dat de admin live team-posities en inzendingen ontvangt.
alter publication supabase_realtime add table public.teams;
alter publication supabase_realtime add table public.submissions;

-- ============================================================
-- Row Level Security
-- MVP: open (anon mag lezen/schrijven) zodat het spel direct werkt.
-- Beperk dit later (bv. enkel writes via Edge Functions of met auth).
-- ============================================================
alter table public.games        enable row level security;
alter table public.teams        enable row level security;
alter table public.points       enable row level security;
alter table public.submissions  enable row level security;

create policy "open games"        on public.games        for all using (true) with check (true);
create policy "open teams"        on public.teams        for all using (true) with check (true);
create policy "open points"       on public.points       for all using (true) with check (true);
create policy "open submissions"  on public.submissions  for all using (true) with check (true);

-- ============================================================
-- Storage bucket voor foto/video-inzendingen
-- ============================================================
insert into storage.buckets (id, name, public)
values ('submissions', 'submissions', true)
on conflict (id) do nothing;

create policy "open submissions read"
  on storage.objects for select using (bucket_id = 'submissions');
create policy "open submissions write"
  on storage.objects for insert with check (bucket_id = 'submissions');

-- ============================================================
-- Optioneel: voorbeeld-spel om snel te testen.
-- ============================================================
insert into public.games (name, code, status)
values ('Demo Spel', 'DEMO', 'active')
on conflict (code) do nothing;
