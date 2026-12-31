-- MST Quest player identities (username-only, no email/password).
-- Enable Anonymous Sign-Ins in Supabase Auth before using the app.

create table if not exists public.players (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  username_lower text generated always as (lower(username)) stored,
  created_at timestamptz not null default now(),
  constraint players_username_format check (username ~ '^[A-Za-z0-9_]{3,16}$'),
  constraint players_username_unique unique (username_lower)
);

alter table public.players enable row level security;

-- Anyone can see public leaderboard names.
create policy "Player names are publicly readable"
  on public.players for select
  using (true);

-- A signed-in anonymous player can create only their own profile.
create policy "Players can create their own profile"
  on public.players for insert
  with check (auth.uid() = id);

-- No public update/delete policy: usernames are reserved once claimed.
