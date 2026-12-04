# UI audit: Notion @ FUTMINNA (before the refresh)

Run with the Unslop method against the live site and the source, 4 December
2026, at the owner's request. The owner reviewed the site on a phone at
390px and raised the main points; this audit confirms them in the code and
adds what the code shows. Counts are from grep over `app/`, `components/`,
`emails/`, `lib/` and `db/`.

Direction (unchanged from PRODUCT.md, refined by the owner): a student
community at FUTMinna, plain spoken and exact, paper and ink world. The one
rich moment is the animated Student OS dashboard film. Everything else
stays quiet.

## Copy

1. **Em dashes and en dashes everywhere.** 79 occurrences across 40 files.
   The user facing ones include the hero button "Join the Community — it's
   free", the hero sentence "meet people who get things done — with Notion
   at the centre", the admin sign in text "a one-tap sign-in link — no
   password needed", email subjects and bodies, the demo rows and seed
   data. Owner rule: remove every one used as punctuation and rewrite the
   sentence.
2. **Ampersands in prose.** 10 occurrences of " & " in source strings, plus
   the `&amp;` form in "learn, build & connect" and "events hosted &
   counting". Owner rule: "and" in prose.
3. **Duplicated tagline.** The hero headline ends "learn, build and
   connect" and the line directly under it repeats "LEARN. BUILD.
   CONNECT." The scrolling strip lower on the page repeats it a third time.
4. **Marketing filler.** "it's free" in the main button, "and counting" on
   the events stat, "100% free, for every student" as a whole stat card.
   (A grep for empower, unlock, journey, vibrant and seamless found none.)
5. **A venue stated as a base.** The Info tab says "We meet at Window on
   America, FUTMinna Main Library, Bosso Campus" and the email footer
   prints the venue like an address. Owner correction: Window on America
   is an event venue, not the community's office or permanent home. The
   next event may be somewhere else. Venues belong on event listings.
6. **The member stat at zero.** "0 registered members" sits in the hero.
   Owner decision, against the first draft of this brief: the real count
   stays, even at zero. Members will start registering soon.

## Type

7. **Three voices at once.** Archivo Black for headlines, Archivo for
   text, Space Mono in capitals for labels and kickers (7 kicker sites in
   the pattern grep, more in looser forms). On a phone all three compete in
   the first screen.
8. **Kickers shout.** Monospaced, uppercase, letterspaced labels open
   nearly every section, a known template tell.

## Colour and surfaces

9. **Uniform heavy borders.** 79 uses of `border-2 border-ink` across
   pages and components: pills, buttons, cards, the menu button, inputs,
   stat cards. Nothing is allowed to be quiet.
10. **Hard offset shadows.** 28 uses of the `shadow-card` family (5px and
    4px solid offsets). Combined with the borders, every element lands
    with the same thud.
11. **Highlighter swipe.** The hero headline puts a green tint swipe
    behind "learn, build" (the `.hl` class in globals.css).
12. **Green spread thin.** Green fills buttons, soft fills sit behind
    banners and pills, gold appears on the demo avatar. The accent stops
    meaning "act here".

## Layout and spacing

13. **Hero actions stack unevenly.** The two hero buttons size to their
    text, so on mobile they stack at different widths.
14. **Header is cramped.** Logo, menu button and Join crowd one bar at
    390px, and the menu button carries the same heavy border and shadow
    as everything else.
15. **Off rhythm spacing.** Hero gaps vary (mt-7, mt-9, gap-3, gap-4)
    with no single rhythm, and section padding alternates without a rule.

## Motion

16. **Count up numbers** (added 4 December at the owner's request) behave
    correctly and respect reduced motion. The dashboard film also pauses
    off screen. No change needed beyond the copy inside the demo rows,
    which uses em dashes.

## What this pass will change

- Copy sweep across pages, components, metadata, seed data, site email
  templates and the two Supabase auth email templates. Zero em dashes, en
  dashes and " & " in user facing strings, proven by grep.
- One type family: Archivo at 800 for headlines, Archivo for text, Space
  Mono kept only for dates, codes and small data.
- Hairline borders and quiet surfaces replace the heavy borders and hard
  shadows. Green is reserved for the primary action, links and active
  states. The highlighter goes.
- Hero rebuilt to one headline, one sentence, one primary button and one
  quiet link, with equal width actions on mobile. Header tidied with a
  plain menu icon button and a Join button that is always visible.
- DESIGN.md rewritten so the public site and the admin share one system
  of cards, tags, buttons, forms and tables.

## Not in scope

Database, auth flows, admin and registration logic, the logo, and the
brand colours themselves. Live announcement and event rows already in the
database keep their text until an admin edits them; the exact replacement
wording is listed in the pull request.

## After the refresh (same greps, branch ui-copy-refresh)

| Check | Before | After |
| --- | --- | --- |
| Em or en dashes in source (app, components, emails, lib, db) | 79 | 0 |
| Ampersands in prose strings | 14 | 0 |
| `border-2 border-ink` outside the print artefacts | 79 | 0 |
| `shadow-card` classes outside the print artefacts | 28 | 0 |
| Monospaced label kickers outside the dashboard film | 7 or more | 0 |

By design, two exceptions remain. The member ID card and the event ticket
are print artefacts, not web chrome, and keep their ink borders. Inside
the dashboard film, two small labels stay monospaced because the film is a
mock of the Notion app itself. Space Mono still carries real data: dates,
member codes, ticket codes and table figures.

Copy changes of note: the hero is one headline, one sentence, one primary
button and one quiet link, with the repeated tagline removed. The venue is
framed as a venue in the Info tab and the email footer names the
university only. The "100 percent free" stat card is gone. The member
count stays as the real number, at the owner's decision. The header Join
button now opens the join page (it pointed at WhatsApp before), and the
duplicate Join link left the menu.

Screenshots at 1440, 768 and 390, before and after, are linked in the pull
request. Two things the code cannot fix: the event titles and descriptions
already stored in the database still carry the old punctuation until an
admin edits them (exact replacement wording is in the pull request), and
the two Supabase auth email subjects are set in the Supabase dashboard,
not in this repo; they were updated there on the same day.
