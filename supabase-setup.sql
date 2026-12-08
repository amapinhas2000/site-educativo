-- ============================================================
-- SABER64 — SCRIPT COMPLETO DO SUPABASE (SEGURO PARA RODAR DE NOVO)
-- Cole no SQL Editor do Supabase e clique em RUN
-- ============================================================

-- 1. Tabela de Jogadores e Ranking Geral
create table if not exists public.saber64_players (
  id text primary key,
  username text not null,
  pin text not null,
  avatar_id text not null default 'robo',
  classroom text not null default 'Geral',
  xp integer not null default 0,
  is_demo boolean not null default false,
  progress jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Adiciona coluna de turma caso a tabela já existisse antes
alter table public.saber64_players
  add column if not exists classroom text not null default 'Geral';

create unique index if not exists saber64_players_username_lower_idx
  on public.saber64_players (lower(username));

-- 2. Tabela de Salas da Arena Ao Vivo 64
create table if not exists public.saber64_live_rooms (
  pin text primary key,
  status text not null default 'lobby',
  config jsonb not null default '{}'::jsonb,
  questions jsonb not null default '[]'::jsonb,
  current_question_index integer not null default 0,
  question_started_at bigint,
  previous_ranks jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. Tabela de Participantes da Arena Ao Vivo 64
create table if not exists public.saber64_live_participants (
  id text primary key,
  room_pin text not null references public.saber64_live_rooms(pin) on delete cascade,
  username text not null,
  avatar_id text not null default 'robo',
  is_bot boolean not null default false,
  linked_player_id text,
  score integer not null default 0,
  streak integer not null default 0,
  max_streak integer not null default 0,
  correct_count integer not null default 0,
  last_round_points integer not null default 0,
  last_round_correct boolean,
  answers jsonb not null default '{}'::jsonb,
  joined_at timestamptz not null default now()
);

create index if not exists saber64_live_participants_room_pin_idx
  on public.saber64_live_participants (room_pin);

-- 4. Tabela de Quizzes Personalizados Salvos pelo Professor
create table if not exists public.saber64_custom_quizzes (
  id text primary key,
  title text not null,
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. Permissões de acesso
alter table public.saber64_players disable row level security;
alter table public.saber64_live_rooms disable row level security;
alter table public.saber64_live_participants disable row level security;
alter table public.saber64_custom_quizzes disable row level security;

grant all on table public.saber64_players to anon, authenticated;
grant all on table public.saber64_live_rooms to anon, authenticated;
grant all on table public.saber64_live_participants to anon, authenticated;
grant all on table public.saber64_custom_quizzes to anon, authenticated;

-- 6. Habilitar Realtime
  a\do $$
  begin
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'saber64_players'
    ) then
      alter publication supabase_realtime add table public.saber64_players;
    end if;

    if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'saber64_live_rooms'
  ) then
    alter publication supabase_realtime add table public.saber64_live_rooms;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'saber64_live_participants'
  ) then
    alter publication supabase_realtime add table public.saber64_live_participants;
  end if;
end $$;
