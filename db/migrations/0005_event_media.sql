-- 0005: event types and media.
-- Online events carry a recording link; every event can carry an
-- album link and a set of gallery photos shown as a slideshow on the
-- event page after the event.

alter table public.events
  add column if not exists event_type text not null default 'physical';

alter table public.events
  drop constraint if exists events_event_type_check;

alter table public.events
  add constraint events_event_type_check
  check (event_type in ('physical', 'online'));

alter table public.events
  add column if not exists recording_url text;

alter table public.events
  add column if not exists album_url text;

alter table public.events
  add column if not exists gallery_paths jsonb not null default '[]'::jsonb;
