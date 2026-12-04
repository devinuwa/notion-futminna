-- 0001_init.sql — Notion @ FUTMINNA core schema
-- All tables have RLS enabled. Public (anon) can only read published content
-- and the member count view. All writes happen through server routes that use
-- the service-role key after server-side checks.

create extension if not exists pgcrypto;

-- ---------- members ----------
create sequence if not exists public.member_code_seq start with 1;

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  member_code text unique,
  full_name text not null,
  email text unique not null,
  phone text,
  department text,
  level text,
  profile_photo_path text,
  created_at timestamptz not null default now()
);

-- Member codes look like NFM-26-0001. The sequence value is taken inside the
-- insert transaction, so two people joining at the same moment can never be
-- handed the same code (sequence allocation is atomic in Postgres).
create or replace function public.set_member_code()
returns trigger
language plpgsql
as $$
begin
  if new.member_code is null then
    new.member_code := 'NFM-' || to_char(now(), 'YY') || '-' ||
                       lpad(nextval('public.member_code_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_set_member_code on public.members;
create trigger trg_set_member_code
  before insert on public.members
  for each row execute function public.set_member_code();

-- Public member count: a view, so the members table itself stays private.
create or replace view public.member_count as
  select count(*)::int as count from public.members;
grant select on public.member_count to anon, authenticated;

-- ---------- events ----------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  starts_at timestamptz not null,
  venue text,
  flyer_path text,
  capacity int,
  status text not null default 'draft' check (status in ('draft', 'published', 'past')),
  checkin_code text,
  created_at timestamptz not null default now()
);

-- ---------- registrations ----------
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  member_id uuid references public.members(id) on delete set null,
  guest_name text,
  guest_email text,
  ticket_code text unique not null,
  checked_in_at timestamptz,
  checked_in_by text,
  method text check (method in ('qr', 'code', 'manual')),
  created_at timestamptz not null default now()
);

-- One registration per member per event; one per guest email per event.
create unique index if not exists registrations_event_member_uniq
  on public.registrations (event_id, member_id) where member_id is not null;
create unique index if not exists registrations_event_guest_uniq
  on public.registrations (event_id, lower(guest_email)) where guest_email is not null;
create index if not exists registrations_event_idx on public.registrations (event_id);

-- ---------- announcements ----------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  kind text not null default 'announcement' check (kind in ('announcement', 'winner', 'info')),
  published_at timestamptz not null default now(),
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- quiz winners ----------
create table if not exists public.quiz_winners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  quiz_title text not null,
  points int not null,
  date date not null,
  photo text,
  created_at timestamptz not null default now()
);

-- ---------- email campaigns ----------
create table if not exists public.email_campaigns (
  id uuid primary key default gen_random_uuid(),
  template text not null,
  subject text not null,
  audience text not null,
  status text not null default 'queued' check (status in ('queued', 'sending', 'sent', 'partial')),
  sent_count int not null default 0,
  queued_count int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- admin tasks (M7) ----------
create table if not exists public.admin_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  details text,
  assigned_to text not null,
  assigned_by text not null,
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- row level security ----------
alter table public.members enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.announcements enable row level security;
alter table public.quiz_winners enable row level security;
alter table public.email_campaigns enable row level security;
alter table public.admin_tasks enable row level security;

-- Public reads: published/past events, all announcements, all quiz winners.
drop policy if exists events_public_read on public.events;
create policy events_public_read on public.events
  for select to anon, authenticated
  using (status in ('published', 'past'));

drop policy if exists announcements_public_read on public.announcements;
create policy announcements_public_read on public.announcements
  for select to anon, authenticated using (true);

drop policy if exists winners_public_read on public.quiz_winners;
create policy winners_public_read on public.quiz_winners
  for select to anon, authenticated using (true);

-- Signed-in admins (allowlist emails) may read members, registrations and
-- tasks directly for live admin screens. Writes still go through server
-- routes with the service-role key. The allowlist is mirrored here because
-- RLS cannot read server env vars.
drop policy if exists members_admin_read on public.members;
create policy members_admin_read on public.members
  for select to authenticated
  using ((auth.jwt() ->> 'email') in (
    'inuwamuhammad930@gmail.com', 'ufidfarooq@gmail.com', 'peterapeh18@gmail.com'));

drop policy if exists registrations_admin_read on public.registrations;
create policy registrations_admin_read on public.registrations
  for select to authenticated
  using ((auth.jwt() ->> 'email') in (
    'inuwamuhammad930@gmail.com', 'ufidfarooq@gmail.com', 'peterapeh18@gmail.com'));

drop policy if exists tasks_admin_read on public.admin_tasks;
create policy tasks_admin_read on public.admin_tasks
  for select to authenticated
  using ((auth.jwt() ->> 'email') in (
    'inuwamuhammad930@gmail.com', 'ufidfarooq@gmail.com', 'peterapeh18@gmail.com'));

-- ---------- storage: photos bucket (public read, service-role write) ----------
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

drop policy if exists photos_public_read on storage.objects;
create policy photos_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'photos');

-- ---------- realtime ----------
-- Live attendance in the admin: registrations changes stream to admins.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'registrations'
  ) then
    alter publication supabase_realtime add table public.registrations;
  end if;
end;
$$;
