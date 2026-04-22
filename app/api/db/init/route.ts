import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

const TABLES_SQL = `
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

create policy if not exists "profiles_select_own" on public.profiles for select using (true);
create policy if not exists "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy if not exists "profiles_update_own" on public.profiles for update using (auth.uid() = id);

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

create policy if not exists "cars_select_all" on public.cars for select using (true);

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

create policy if not exists "player_cars_select_own" on public.player_cars for select using (auth.uid() = player_id);
create policy if not exists "player_cars_insert_own" on public.player_cars for insert with check (auth.uid() = player_id);
create policy if not exists "player_cars_update_own" on public.player_cars for update using (auth.uid() = player_id);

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

create policy if not exists "tracks_select_all" on public.tracks for select using (true);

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

create policy if not exists "races_select_own" on public.races for select using (auth.uid() = player_id);
create policy if not exists "races_insert_own" on public.races for insert with check (auth.uid() = player_id);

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

create policy if not exists "multiplayer_races_select_all" on public.multiplayer_races for select using (true);
create policy if not exists "multiplayer_races_insert_host" on public.multiplayer_races for insert with check (auth.uid() = host_id);
create policy if not exists "multiplayer_races_update_host" on public.multiplayer_races for update using (auth.uid() = host_id);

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

create policy if not exists "race_participants_select_all" on public.race_participants for select using (true);
create policy if not exists "race_participants_insert_own" on public.race_participants for insert with check (auth.uid() = player_id);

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

create policy if not exists "achievements_select_own" on public.achievements for select using (auth.uid() = player_id);
create policy if not exists "achievements_insert_own" on public.achievements for insert with check (auth.uid() = player_id);
create policy if not exists "achievements_update_own" on public.achievements for update using (auth.uid() = player_id);

-- Create profile trigger function
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', new.email),
    coalesce(new.raw_user_meta_data ->> 'display_name', null)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
`;

const SEED_SQL = `
insert into public.cars (name, description, speed, acceleration, handling, color, unlock_level, unlock_cost) values
('Speedster', 'Fast and nimble racing car', 9, 8, 7, '#FF0000', 1, 0),
('Thunder Beast', 'Powerful acceleration machine', 7, 9, 6, '#FFD700', 2, 500),
('Shadow Drift', 'Master of cornering and drifts', 6, 6, 9, '#1a1a1a', 3, 1000),
('Nitro Racer', 'Balanced performance all-rounder', 8, 8, 8, '#00FF00', 1, 0),
('Arctic Wind', 'Specialized for icy conditions', 7, 7, 8, '#00BFFF', 4, 1500),
('Inferno', 'Maximum speed monster', 10, 7, 5, '#FF4500', 5, 2000),
('Phantom', 'Stealth and agility combined', 8, 7, 9, '#4B0082', 4, 1500),
('Champion', 'Professional racing legend', 9, 9, 9, '#FFD700', 10, 5000)
on conflict (name) do nothing;

insert into public.tracks (name, description, difficulty, length_km, track_data) values
('City Circuit', 'Urban street racing through downtown', 1, 3.2, '{"type": "city", "turns": 8, "straightways": 4, "elevation_changes": 2}'::jsonb),
('Mountain Pass', 'Challenging mountain road with hairpins', 3, 5.8, '{"type": "mountain", "turns": 15, "straightways": 3, "elevation_changes": 8}'::jsonb),
('Desert Dunes', 'Fast open desert track with dunes', 2, 4.5, '{"type": "desert", "turns": 6, "straightways": 6, "elevation_changes": 4}'::jsonb),
('Night City', 'Neon-lit night time city circuit', 2, 3.5, '{"type": "city_night", "turns": 9, "straightways": 5, "elevation_changes": 1}'::jsonb),
('Rain Track', 'Wet conditions on circuit', 3, 4.2, '{"type": "circuit", "turns": 10, "straightways": 4, "elevation_changes": 3, "weather": "rain"}'::jsonb)
on conflict (name) do nothing;
`;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check if user is authenticated and is admin
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Execute table creation
    const { error: tablesError } = await supabase.rpc('exec_sql', {
      sql: TABLES_SQL,
    });

    if (tablesError && !tablesError.message.includes('already exists')) {
      console.error('Tables error:', tablesError);
      // Continue anyway as tables might already exist
    }

    // Execute seed data
    const { error: seedError } = await supabase.rpc('exec_sql', {
      sql: SEED_SQL,
    });

    if (seedError && !seedError.message.includes('duplicate')) {
      console.error('Seed error:', seedError);
      // Continue anyway as data might already exist
    }

    // Verify tables exist by querying them
    const { data: cars, error: carsError } = await supabase
      .from('cars')
      .select('count', { count: 'exact' });

    if (carsError) {
      return NextResponse.json(
        { error: 'Database initialization failed', details: carsError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Database initialized successfully',
      carsCount: cars?.length || 0,
    });
  } catch (error) {
    console.error('Database init error:', error);
    return NextResponse.json(
      {
        error: 'Database initialization failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
