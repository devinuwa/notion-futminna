# PROGRESS — Notion @ FUTMINNA rebuild (autopilot run, night of 2026-12-03)

## Setup (done)
- Read PRODUCT.md, DESIGN.md, README.md, the Unslop + Impeccable skills, and the full
  current site (index.html) for copy and seed data.
- Moved the fresh Next.js 16.5 / React 19 / Tailwind 4 scaffold into the project root,
  ran npm install, added @supabase/supabase-js, @supabase/ssr, zod, nodemailer, qrcode,
  html-to-image, @react-email/components + render, pg, vitest, playwright.
- Copied the current site assets into public/assets (lockup, cube, flyer, highlights, team).
- Removed the scaffold's cacheComponents/partialPrefetching flags (classic dynamic
  rendering fits this app better) and allowed Supabase Storage images in next.config.
- Local git initialised for per-milestone commits (owner's name, no co-author trailers).

## BLOCKER — database migrations cannot be applied from this sandbox
- Direct Postgres connections are blocked by the sandbox network policy. The block
  message, verbatim: "Database connections is turned off for this assistant. To allow
  it, ask the user to open Muse settings -> Permissions -> Direct network protocols
  and switch databases from Deny to Ask."
- The migrations are written and ready: db/migrations/0001_init.sql (schema, member-code
  sequence + trigger, RLS, storage bucket, realtime) and 0002_seed.sql (site seed data).
  scripts/migrate.mjs applies them in order once DB access is allowed. They can also be
  pasted into the Supabase dashboard SQL editor.
- HTTPS access to Supabase (REST, Auth, Storage) works fine, so the app itself can run
  against the live project as soon as the tables exist. Until then, public pages render
  their designed empty states.
- Playwright's Chromium download also needs an approval that timed out once; will retry.
  If it stays blocked, screenshots fall back to any Chromium the sandbox already has.

## BLOCKER — screenshots cannot be taken inside this sandbox
- Playwright's own Chromium download stalls on a permission approval that times
  out with nobody awake to grant it (tried three times).
- The sandbox's managed Chromium (/opt/meta-chromium/chrome) refuses direct use:
  "Hatch WebGL domain policy is required for browser startup" — under both
  Playwright and plain headless CLI.
- Fallback used tonight: production build + lint + SSR HTML assertions against
  the locally running production server. Visual screenshot verification at
  1440/768/390 still needs doing — either approve the Playwright download, or
  screenshot the Vercel preview deployment of the rebuild branch from a browser.
- The storage asset upload (scripts/upload-assets.mjs) also waits on this: its
  first run reported "Bucket not found" for every file because the photos bucket
  is created by the blocked migration. The script now creates the bucket itself
  via the Storage API; it needs one successful run after network approvals.

## Milestones
- M1 scaffold + home: DONE — commit 1b323a4. Build + lint clean; SSR HTML assertions passed.
- M2 /join: DONE — commit 282b3df. Photo upload, Zod validation, honeypot, rate limit,
  duplicate-email 409 with the existing member code, ID card download, welcome campaign queued.
- M3 /admin: DONE — commit cc17dc8. Magic-link sign-in, allowlist on every page and API
  route (verified 401 unauthenticated), overview, members table + CSV, announcements and
  winners editors. Gallery page is a simple list (simplification, as the spec allowed).
- M4 events: DONE — commit d5de54d. Admin editor with flyer upload and capacity, public
  /e/[slug] with member/guest registration, unique ticket codes, QR ticket card.
- M5 email: DONE — commit 98d21b3. 5 React Email templates in the Freebuff letterhead,
  provider-agnostic sendEmail(), admin composer with preview/test-send, 400/day cap with
  queueing, campaigns recorded, unsubscribe flow (migration 0003). Live sending still
  blocked on the owner's Gmail App Password — campaigns record as queued, never crash.
- M6 check-in: DONE — commit 29284e3. Public self check-in (window: opens 2h before the
  start, closes 4h after; double check-in refused kindly), admin door console with
  search, manual/code entry, camera QR via BarcodeDetector where available (typed code
  is the fallback elsewhere), Realtime attendance with 15s polling fallback.
- M7 admin tasks: DONE — commit 03fecc3. admin_tasks board: create/assign to any of the
  three admins, due dates, assignee/status filters, inline status changes, delete, and a
  highlighted "Your open tasks" section for the signed-in admin.
- Tests: DONE — commit d9f55d9. Vitest, 23 tests, all passing: member-code format and the
  uniqueness contract, check-in window boundaries and double-check-in rules.
- M8 QA + polish: DONE (code-level; visual screenshots still blocked — see blocker above).
  Audit results: no emoji icons anywhere; no purple/hue classes; the only gradients are
  the sanctioned footer wordmark fade and the flat headline highlighter; gold appears
  only on winner elements; every image has alt text; global :focus-visible ring present;
  reduced-motion handled for the marquee and smooth scroll; all spacing on the 4px grid
  (no odd arbitrary spacing values). Fixes made: gallery tab buttons and the mobile menu
  button raised to ~42px tap height. Contrast spot checks: muted #5C5C55 on paper ≈
  6.3:1, footer fineprint #9A9A93 on ink ≈ 5.9:1 — both pass 4.5:1. Full route smoke
  test on the production build: /, /join, /unsubscribe, /admin, /admin/tasks all 200,
  unknown event 404, /api/member-count 200.

## Still blocked (owner actions)
1. Database migrations 0001–0003 not applied — direct Postgres is denied by sandbox
   network policy. Apply via the Supabase dashboard SQL editor, or switch Databases
   from Deny to Ask in Muse settings → Permissions → Direct network protocols and
   re-run scripts/migrate.mjs. Until then the live tables do not exist and pages show
   designed empty states.
2. Screenshots at 1440/768/390 — Playwright Chromium download needs an approval;
   alternatively screenshot the Vercel preview of the rebuild branch.
3. GitHub push + PRs — write approvals timed out overnight with nobody awake. All work
   is committed locally on the rebuild branch history (commits listed above); push
   branch rebuild/nextjs and open the per-milestone PRs when approvals go through.
   Nothing has been merged; main and the live site are untouched.
4. Gmail App Password — GMAIL_APP_PASSWORD is empty in .env.local; add it via secure
   entry to switch live email sending on. Campaigns queue safely until then.
5. Storage assets — run scripts/upload-assets.mjs once after the migrations (it now
   creates the photos bucket itself via the Storage API).

## Update 2026-12-04 04:23 WAT (Muse, after the build)
- Migrations 0001–0003 APPLIED via the Supabase dashboard SQL Editor (direct Postgres is
  denied in the sandbox). Verified in the Table Editor: all 8 tables + member_count view
  exist; events = 3 rows, announcements = 3 rows, quiz_winners = 1 row (Adeniran Abdullahi).
  Blocker 1 above is RESOLVED. Remaining owner actions: GitHub push approvals, Gmail App
  Password, asset upload run, preview screenshots.

## 2026-12-04 morning — push, PR, preview (Inuwa present)
- Push authorised 06:13 WAT. Branch rebuild/nextjs created from main (a8e324d); 96 text files pushed in 4 milestone-grouped commits. Not pushed: package-lock.json (320KB exceeds the connector's ~128KB single-argument limit; Vercel resolves fresh), skill bundles and tooling (~84MB, local only), binary images (served from Supabase Storage), legacy/ (main's static files remain on the branch).
- Storage fix (33f7a3f local / pushed): siteAsset() now returns Supabase Storage public URLs (photos bucket, site/ prefix); scripts/upload-assets.mjs run: 18/18 assets uploaded.
- PR #1 OPEN: https://github.com/devinuwa/notion-futminna/pull/1 (base main, head rebuild/nextjs). Merge held for Inuwa's review.
- Vercel env vars set on project notion-futminna (Production + Preview): NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAILS, GMAIL_USER. GMAIL_APP_PASSWORD still pending Inuwa's secure entry.
- First preview builds failed with STATIC_BUILD_NO_OUT_DIR: the Vercel project was configured for the static site. Fix: vercel.json {"framework":"nextjs"} on the branch (commit 170cc2e). Preview then Ready: https://notion-futminna-git-rebuild-nextjs-inuwa.vercel.app
- Preview QA (live, via browser): home renders fully (header, hero, 5 tabs, announcements, winner card, seeded events). Member count 0 is correct (no registrations yet).
- Event card fix (031ec03 local / 1ae226e branch): cards stretched to the tallest card in the row, leaving blank space and a scroll-paint glitch on the Showdown card. Added self-start to EventCard; re-tested live: card compact, text readable at all scroll positions.
- Still open: Inuwa reviews PR #1 and decides the merge; Gmail App Password via secure entry; screenshots at 1440/768/390 still not captured (Playwright download blocked) — preview link is the visual check for now.

## 2026-12-04 — MERGED AND LIVE IN PRODUCTION
- GMAIL_APP_PASSWORD saved in Vercel (Production + Preview, Secret) by Inuwa via browser takeover (the vault cannot fill non-sign-in fields); the checker restored the key name and Preview scope before saving.
- PR #1 merged by Inuwa 07:06 WAT. Production verified minutes later: https://notion-futminna.vercel.app serves the Next.js rebuild (hero, live stats, sections, team photos from Supabase Storage). The old static site is replaced.
- Remaining polish items: screenshots at 1440/768/390 (Playwright still blocked in the sandbox; check on a real phone instead); first admin test-send to confirm SMTP end to end; vault note — the secure card saved the app password as a Google login, which may have replaced Inuwa's normal Google password in the vault (fix with a fresh card when convenient).

## 2026-12-04 (later morning): Freebuff features, then UI and copy refresh LIVE
- Count-up stats (Freebuff style) and the animated Student OS dashboard film
  were built, verified live over two check rounds, and polished (short loop
  fade, autopilot rows cascade with the card).
- UI and copy refresh (owner's brief, direction approved 07:56 WAT with two
  corrections: Window on America is a venue, not a base; the real member
  count stays even at 0): Unslop audit in docs/ui-audit.md, copy sweep to
  zero em/en dashes and zero prose ampersands (grep proven), DESIGN.md
  rewritten (hairline system, Archivo only, green rationed), header rebuilt,
  hero rebuilt, admin restyled to the same system. Supabase auth email
  subjects and footers cleaned in the dashboard the same day.
- PR #2 merged by Muse at the owner's instruction on 2026-12-04 (merge sha
  95a4824). Verified live on production minutes later: new title, hero copy
  and section labels serving.
- Still open: two stored event rows keep old punctuation until an admin
  edits them (exact wording in PR #2); local screenshot capture stays
  blocked in the sandbox, so no PR screenshots; the ui-copy-refresh branch
  still exists remotely (one click delete, like rebuild/nextjs).

## 2026-12-05: One-tap member event registration
- New POST /api/members/lookup (exact member code or email, rate limited, email never returned) plus lib/member-ref.ts helpers with tests (30/30 passing).
- EventRegisterForm member mode: "Find my details" shows a Welcome back card (name, department, level, member code) and the submit button becomes "Register as {first name}".
- Verified live end to end with a temporary published event (lookup, registration, duplicate returns the same ticket), then the test event and registration were deleted. Members table now holds 3 real members: NFM-26-0001 Suleiman Adamu, NFM-26-0003 Adewumi, NFM-26-0004 Peter Apeh.

## 2026-12-05: Built-in quiz (Kahoot-style)
- Migration 0004 applied live: quizzes, quiz_questions, quiz_attempts, quiz_answers (RLS on; access via API routes). Admin-read policies applied separately for consistency.
- Admin: new Quiz tab (/admin/quiz) to create quizzes, write questions (4 options, correct radio, per-question time limit, default 15s), publish for a shareable /q/<slug> link, end the quiz, publish the top 3 into quiz_winners, download a leaderboard PNG, and generate the winner spotlight flyer (canvas port of the approved Showdown spotlight layout).
- Play: /q/<slug> join by name or member ID/email, per-question countdown, server-side scoring (correct = up to 1000 points, faster earns more; timeouts score 0). Correct answers stay hidden until the admin ends the quiz, then the leaderboard and a per-player review appear.
- Verified: 35/35 tests, build and lint clean; full local play-through with two players (scores 1750 vs 1433 ranked correctly); live production play-through (867 points for a 4-second correct answer) with cleanup after. Admin APIs return 401 when signed out.

## Resources tab, billboard event gallery and event flyers (2026-12-05)
- New Resources tab: a four level path (Start from zero, Build real systems, Automate and use AI, Become a hero) built around Notion Academy, Thomas Frank's free courses and the community's own demos, plus free templates grouped for students, developers, community managers, product managers, designers and automation. All links researched and checked live (lib/resources.ts).
- Event cards are now billboard style: a large 16:10 flyer across the top of the card, with a branded placeholder for events that have no flyer yet.
- Flyers generated for the two events that had none (The Build Session, The Notion Showdown), uploaded to storage and set on their rows. The next upcoming event will take the same treatment as soon as its details exist.
- WhatsApp share button from the previous entry is live on event pages and cards.
- Tests 41/41, build and lint clean.

## Event types, recordings, galleries, certificates and member lists (2026-12-05)
- Migration 0005 applied live: events gain event_type (physical/online), recording_url, album_url and gallery_paths.
- Admin event form: type picker, recording link for online events, flyer upload (as before), photo album link and a multi-photo gallery uploader.
- After saving an event the admin gets its registration link with Copy and WhatsApp share buttons; the same link and copy button sit on every event row.
- Registered members panel per event: full list with ticket codes and check-in state, inline edit for guests, check-in toggle, remove, CSV export, and certificates of participation (per person or all at once) generated from one branded template.
- Public event page: Online marker, Watch the recording and photo album buttons, and a photo slideshow for past events. Event cards carry an ONLINE badge.
- Tests 43/43, build and lint clean.

## General QA (2026-12-05)
- Full audit of architecture, stack, load time, schema, security, accessibility and SEO. Report: docs/qa-report-2026-12-05.md. Overall about 8.5/10.
- Fixed during QA: security headers in next.config, Open Graph and Twitter metadata, robots and sitemap, and migration 0006 adding three indexes (quiz attempts by quiz, quiz answers by question, events by start time), applied live.
- Verified live: RLS enabled on all 12 tables; the two email tables are service role only. Live timings: home TTFB about 1.1s, join about 0.5s, event pages 0.5 to 0.8s.

## Quiz feedback fixes (2026-12-06)
- Player answer feedback: clicking an option now marks it at once (dark fill with a check, the other options fade, "Answer locked in." shows), the countdown freezes at the answer moment, and when the result arrives the picked option turns green or red while the points banner shows below it. Before this, the options vanished and nothing showed which one you had picked.
- Spotlight flyer layout fixed: the drawing helpers centred text using the physical canvas width while the flyer draws on a scaled 2160 x 3000 grid, which pushed the title, initials, pill and footer off the left edge. They now take the logical width, and the pill text shrinks to fit its pill.
- Leaderboard image: more space between the quiz title, the date and the first row.
- Admin Quiz tab: "Upload winner photo" next to the spotlight button. An uploaded photo is used on the flyer instead of the member profile photo or initials, and can be removed again.

## Quiz 100-player load work (2026-12-15)
- Health and quiz-state reads cached for a few seconds (in-memory TTL cache
  with request coalescing, plus CDN s-maxage: health 5s, quiz state 3s).
  The Telegram monitor and webhook still check health fresh every time, so
  degradation is never hidden from them. Draft or missing quizzes are never
  cached.
- Answer endpoint trimmed from seven or eight sequential database queries
  to three round trips (one parallel read batch, insert, one update that
  also stamps finished_at). Rate limits fixed for a hall on one Wi-Fi:
  answers are now limited per player attempt (120/hour) with a high per-IP
  ceiling, and joining allows 300/hour per IP instead of 30.
- Verified three ways: 50/50 tests, type check, lint and build clean;
  live deployment checked (home, health, monitor, ended quiz); simulated
  100-player test on a throwaway quiz, 800/800 requests succeeded (join
  avg 0.68s, answer rounds avg 0.69 to 1.08s, slowest answer 1.77s,
  waiting-room poll avg 0.20s), database showed 100 attempts, 100
  finished, 500 answers, then the test quiz was deleted and verified gone.
  Health burst (100 requests, 50 concurrent) improved from avg 9.3s /
  slowest 13.7s to avg about 2.6s / slowest about 5.2s; the test client
  itself is now the bottleneck (a static file bursts at the same speed).
