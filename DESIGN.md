# DESIGN.md: Notion @ FUTMINNA Website

The brand is real, so it stays: paper, ink, Notion green, the community logo.
What changed in the December 2026 refresh is discipline. The chrome is quiet:
hairline borders, no hard shadows, one type family, and green only where it
means "act here". The one rich moment on the home page is the animated
Student OS dashboard film. Everything around it stays calm so the film and
the content carry the page.

Direction (from PRODUCT.md, Unslop method): a student community at FUTMinna,
plain spoken and exact. World: paper and ink. Signature: the live member
count, which is real data or it does not appear at all.

## Tokens

- **Paper** `#FAF9F6`: page background, carrying the faint grid from the approved community flyer template (locked 2026-12-08) with a slow water-like ripple; the grid rests static under reduced motion. **Ink** `#111111`: text and the footer.
- **Card** `#FFFFFF`: raised surfaces. **Line** `#E4E1D8`: the one border
  colour, a warm hairline used for cards, inputs, dividers and table rows.
- **Green** `#0F7B3D`: the only accent. Primary buttons, links, active
  states, the focus ring. **Green deep** `#0B6A34`: primary button hover.
- **Green soft** `#E3F2E7`: small status chips only (pinned, checked in,
  all done). Never a section background, never decoration.
- **Gold** `#F2C230`: winners only. Gold means a win, nothing else.
- **Muted text** `#5C5C55`. Footer fine print `#9A9A93` on ink.
- Spacing on a 4px grid only: 4, 8, 12, 16, 20, 24, 32, 48, 64. Sections use
  one rhythm: 40px top and bottom on phones, 64px on larger screens.
- Radius: cards 14px, controls 10px, chips full. Borders are 1px Line
  everywhere in the chrome. No offset shadows anywhere; elevation is the
  white card on paper plus the hairline.

## Type

One family: **Archivo**. Display headlines are Archivo at weight 800 with
slightly tight letter spacing. Text is Archivo at 400, 500 and 600.
**Space Mono** survives only for data: dates, member codes, ticket codes,
check in codes and table figures. It is never a label voice.

Scale: hero headline 40 to 64px, section titles 27 to 38px, card titles
17 to 20px, body 15 to 16px, small text 13px, labels 12px.

Kickers (section labels) are Archivo 600, 12px, uppercase, letterspaced,
in green or muted. One per section, and only where the section needs one.

## Components (one system for the public site and the admin)

- **Primary button**: green fill, white text, radius 10px, padding 12px by
  20px, weight 600, minimum height 44px. Hover is green deep. No border,
  no shadow. One primary action per screen area.
- **Secondary action**: a quiet text link in green with an underline on
  hover, or a white button with a hairline border when it must sit beside
  the primary. In the hero, the two actions stack at equal width on mobile.
- **Card**: white, 1px Line border, radius 14px, padding 20 to 24px.
- **Tag or chip**: paper background, hairline border, full radius, 12 to
  13px text. Status chips may use green soft.
- **Input**: white, 1px Line border, radius 10px, padding 12px, 15px text.
  Focus shows the green ring. Labels are 13px and semibold.
- **Table**: no box. Hairline row dividers, 14px text, headers 12px
  uppercase muted, figures and codes in Space Mono. Rows stack on phones.
- **Stat**: no card. A large Archivo 800 number over a 13px muted label,
  in a row divided by hairlines. Numbers are always real data.
- **Header**: white or paper bar with a hairline under it. Logo left, a
  plain menu icon button on mobile, and the Join button always visible.
- **Print and download artefacts** (the member ID card and the event
  ticket) are product visuals, not chrome. They keep their stronger ink
  borders by design.

## Hard rules

- No gradients, no glows, no gradient text. One exception, by the owner's
  explicit direction: the giant footer wordmark fades white to transparent
  on the ink footer.
- No highlighter swipes behind headline words. Weight, size and spacing do
  the work.
- No emoji as labels or icons. Icons are inline SVG.
- No nested cards, no side tab borders, no decorative glyphs.
- Copy: no em dashes or en dashes as punctuation, no ampersands in prose,
  British spelling, concrete claims only. See docs/ui-audit.md.
- Every interactive element works by keyboard with a visible focus ring.
  Text contrast 4.5:1 or better. Touch targets 44px or more. Motion
  respects prefers-reduced-motion.

## Layout

- Public home: header, hero (one headline, one sentence, one primary
  button and one quiet link, then the stats row), the dashboard film, the
  tabbed gallery (Upcoming, Past events, Announcements, Quiz winners,
  Info), highlights reel, spotlight, who we are, templates and tools, core
  team, join steps, collaborate band, footer with the giant wordmark.
- Widths checked at 1440, 768 and 390 before work is called done.
- Admin: left sidebar on desktop, top tabs on mobile, the same components
  as the public site. Every screen has loading, empty and error states.

## Email

Freebuff style letterhead for all five templates and the two Supabase auth
emails: a white rounded card on a soft pale background, the big Notion @
FUTMINNA lockup at the top, one clear action button, a plain footer. The
footer names the university only. Venues belong to event listings, never
to the letterhead, because the community has no permanent venue.
