-- Built-in quiz (Kahoot-style): admins create quizzes, players join by
-- link, answers are scored server-side, and the top 3 can be published
-- into quiz_winners. All reads and writes go through API routes with the
-- service-role key; the admin-read policies below exist so signed-in
-- admins could read directly, mirroring the other tables.

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  status text not null default 'draft' check (status in ('draft', 'live', 'ended')),
  created_by text,
  created_at timestamptz not null default now(),
  ended_at timestamptz,
  winners_published_at timestamptz
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  position int not null,
  question text not null,
  options jsonb not null,
  correct_index int not null,
  time_limit int not null default 15,
  unique (quiz_id, position)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  player_name text not null,
  member_id uuid references public.members(id) on delete set null,
  score int not null default 0,
  correct_count int not null default 0,
  total_time_ms int not null default 0,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  chosen_index int,
  correct boolean not null default false,
  points int not null default 0,
  time_ms int not null default 0,
  created_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);

alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers enable row level security;

drop policy if exists quizzes_admin_read on public.quizzes;
create policy quizzes_admin_read on public.quizzes
  for select to authenticated
  using ((auth.jwt() ->> 'email') in (
    'inuwamuhammad930@gmail.com', 'ufidfarooq@gmail.com', 'peterapeh18@gmail.com'));

drop policy if exists quiz_questions_admin_read on public.quiz_questions;
create policy quiz_questions_admin_read on public.quiz_questions
  for select to authenticated
  using ((auth.jwt() ->> 'email') in (
    'inuwamuhammad930@gmail.com', 'ufidfarooq@gmail.com', 'peterapeh18@gmail.com'));

drop policy if exists quiz_attempts_admin_read on public.quiz_attempts;
create policy quiz_attempts_admin_read on public.quiz_attempts
  for select to authenticated
  using ((auth.jwt() ->> 'email') in (
    'inuwamuhammad930@gmail.com', 'ufidfarooq@gmail.com', 'peterapeh18@gmail.com'));

drop policy if exists quiz_answers_admin_read on public.quiz_answers;
create policy quiz_answers_admin_read on public.quiz_answers
  for select to authenticated
  using ((auth.jwt() ->> 'email') in (
    'inuwamuhammad930@gmail.com', 'ufidfarooq@gmail.com', 'peterapeh18@gmail.com'));
