-- Create profiles table (user data)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  level int default 1,
  total_xp int default 0,
  total_wins int default 0,
  total_races int default 0,
  credits int default 1000,
  created_at timestamp with time zone default now()
);


alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select using (true);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Create cars table (car definitions)
create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  speed int default 7,
  acceleration int default 7,
  handling int default 7,
  image_url text,
  color text default '#FF0000',
  unlock_level int default 1,
  unlock_cost int default 0,
  created_at timestamp with time zone default now()
);

alter table public.cars enable row level security;

create policy "cars_select_all" on public.cars for select using (true);

-- Create player cars (cars owned by players)
create table if not exists public.player_cars (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles(id) on delete cascade,
  car_id uuid not null references public.cars(id),
  is_favorite boolean default false,
  created_at timestamp with time zone default now(),
  unique(player_id, car_id)
);

alter table public.player_cars enable row level security;

create policy "player_cars_select_own" on public.player_cars for select using (auth.uid() = player_id);
create policy "player_cars_insert_own" on public.player_cars for insert with check (auth.uid() = player_id);
create policy "player_cars_update_own" on public.player_cars for update using (auth.uid() = player_id);

-- Create tracks table
create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  difficulty int default 1,
  length_km decimal(5,2),
  thumbnail_url text,
  background_image_url text,
  track_data jsonb,
  created_at timestamp with time zone default now()
);

alter table public.tracks enable row level security;

create policy "tracks_select_all" on public.tracks for select using (true);

-- Create races table
create table if not exists public.races (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks(id),
  player_id uuid not null references public.profiles(id) on delete cascade,
  car_id uuid not null references public.cars(id),
  ai_difficulty text default 'normal',
  race_type text default 'single',
  status text default 'completed',
  finish_position int,
  finish_time int,
  xp_earned int default 0,
  credits_earned int default 0,
  lap_times int[] default '{}',
  created_at timestamp with time zone default now()
);

alter table public.races enable row level security;

create policy "races_select_own" on public.races for select using (auth.uid() = player_id);
create policy "races_insert_own" on public.races for insert with check (auth.uid() = player_id);

-- Create multiplayer races table
create table if not exists public.multiplayer_races (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks(id),
  status text default 'waiting',
  max_players int default 4,
  current_players int default 1,
  host_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamp with time zone default now(),
  started_at timestamp with time zone,
  completed_at timestamp with time zone
);

alter table public.multiplayer_races enable row level security;

create policy "multiplayer_races_select_all" on public.multiplayer_races for select using (true);
create policy "multiplayer_races_insert_host" on public.multiplayer_races for insert with check (auth.uid() = host_id);
create policy "multiplayer_races_update_host" on public.multiplayer_races for update using (auth.uid() = host_id);

-- Create multiplayer race participants table
create table if not exists public.race_participants (
  id uuid primary key default gen_random_uuid(),
  race_id uuid not null references public.multiplayer_races(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  car_id uuid not null references public.cars(id),
  finish_position int,
  finish_time int,
  created_at timestamp with time zone default now(),
  unique(race_id, player_id)
);

alter table public.race_participants enable row level security;

create policy "race_participants_select_all" on public.race_participants for select using (true);
create policy "race_participants_insert_own" on public.race_participants for insert with check (auth.uid() = player_id);

-- Create player achievements table
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles(id) on delete cascade,
  achievement_type text not null,
  progress int default 0,
  completed boolean default false,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  unique(player_id, achievement_type)
);

alter table public.achievements enable row level security;

create policy "achievements_select_own" on public.achievements for select using (auth.uid() = player_id);
create policy "achievements_insert_own" on public.achievements for insert with check (auth.uid() = player_id);
create policy "achievements_update_own" on public.achievements for update using (auth.uid() = player_id);
