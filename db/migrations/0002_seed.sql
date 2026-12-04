-- 0002_seed.sql — seed data taken word-for-word from the current live site
-- (~/workspace/notion-futminna-site/index.html). Do not invent events.

insert into public.events (slug, title, description, starts_at, venue, flyer_path, status, checkin_code)
values
  (
    'the-build-session',
    'The Build Session — Learning Lab + Mini Buildathon',
    'Our first physical event: Notioneers went from virtual to reality — learning, building and connecting.',
    '2026-11-18T10:00:00+01:00',
    'Window on America, FUTMinna Main Library',
    null,
    'past',
    substr(md5(random()::text), 1, 6)
  ),
  (
    'the-notion-showdown',
    'THE NOTION SHOWDOWN',
    'Five fast rounds, 335 points on the table. Champion: Adeniran Abdullahi with 220 points.',
    '2026-11-28T19:00:00+01:00',
    'WhatsApp Quiz Night',
    null,
    'past',
    substr(md5(random()::text), 1, 6)
  ),
  (
    'build-your-student-os-workshop',
    'Build Your Student OS — Student OS Workshop',
    'A hands-on workshop: build your own Student OS in Notion — one workspace for your courses, assignments, notes and deadlines. Bring a laptop and charger, and create a free Notion account before the session.',
    '2026-12-02T13:00:00+01:00',
    'Window on America, FUTMinna Main Library',
    'site/flyer-student-os.jpg',
    'past',
    substr(md5(random()::text), 1, 6)
  )
on conflict (slug) do nothing;

insert into public.quiz_winners (name, quiz_title, points, date, photo)
select 'Adeniran Abdullahi', 'THE NOTION SHOWDOWN', 220, '2026-11-28', null
where not exists (
  select 1 from public.quiz_winners
  where name = 'Adeniran Abdullahi' and quiz_title = 'THE NOTION SHOWDOWN'
);

insert into public.announcements (title, body, kind, published_at, pinned)
select * from (values
  (
    'The founding team is live',
    'Six people, one mission. Our founding core team is now public, with Fatima Olajide joining as Community Lead.',
    'announcement',
    '2026-11-30T09:00:00+01:00'::timestamptz,
    false
  ),
  (
    'Build Your Student OS is this Wednesday',
    '1:00 PM at Window on America, FUTMinna Main Library. Bring a laptop and charger, and create a free Notion account before you come.',
    'announcement',
    '2026-12-01T09:00:00+01:00'::timestamptz,
    true
  ),
  (
    'First Notion Champion crowned',
    'Adeniran Abdullahi won THE NOTION SHOWDOWN with 220 points. Congratulations, champion.',
    'winner',
    '2026-11-28T21:00:00+01:00'::timestamptz,
    false
  )
) as v(title, body, kind, published_at, pinned)
where not exists (select 1 from public.announcements a where a.title = v.title);
