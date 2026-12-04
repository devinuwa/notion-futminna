-- 0003_email_unsubscribes.sql — addresses that opted out of community email.
-- Written only through the /unsubscribe route (service role). Audience
-- resolution excludes these addresses from every campaign.

create table if not exists public.email_unsubscribes (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.email_unsubscribes enable row level security;
-- No public policies: only the service role reads or writes this table.
