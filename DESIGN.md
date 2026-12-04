# DESIGN.md — Notion @ FUTMINNA Website

Built from the current site's brand, cleaned up with Impeccable, Taste Skill and Unslop.
The brand is real, so it stays: paper, ink, Notion green, Archivo type, hard borders.
What changes is discipline: one system, quiet chrome, colour only where it means something.

## Tokens
- **Paper** `#F7F6F3` — page background. **Ink** `#111111` — text, borders, footer.
- **Card** `#FFFFFF`. **Green** `#0F7B3D` — the one accent: primary actions, the live count,
  links in the footer. **Green soft** `#E3F2E7` / `#9BD8AE` — tints for chips and the highlight.
- **Gold** `#F2C230` (current badge colour family) — winners only. Gold means a win, nothing else.
- **Muted text** `#5C5C55`. Footer fine print `#9A9A93` on ink.
- Spacing on a 4px grid only: 4, 8, 12, 16, 20, 24, 32, 48, 64. No one-off values like 13px or 18px padding.
- Radius: cards 14px, controls 10px, chips full. Borders 2px ink on public cards, 1px quiet
  hairlines inside the admin.
- Hard offset shadow (4px 4px 0 ink) is the brand's shadow, used on public cards only.
  The admin uses no hard shadows: flat surfaces, hairline dividers, dense rows.

## Type
- **Archivo Black** for display headlines only. **Archivo** for UI and body.
  **Space Mono** for data: member IDs, ticket codes, dates, counts.
- Kickers: Space Mono, green, sparing. One kicker per section at most, not every block.
- Body text 16px minimum on public pages, 14px in admin tables.

## Hard rules (from the three skills)
- No purple or hue gradients, no glows, no gradient text. One exception, by the owner's
  explicit direction: the giant footer wordmark fades white to transparent on the ink footer.
- No emoji as labels or icons. Icons are inline SVG. (The old site's trophy emoji in the
  spotlight medal is replaced by the winner's photo medallion treatment.)
- No nested cards, no side-tab borders, no decorative star glyphs or "Made with ♡" flourishes.
- One bright moment per screen: the flyer or the photo reel. Buttons and nav stay ink/paper/green.
- Every interactive element works by keyboard, with a visible focus ring. Text contrast 4.5:1 or better.

## Layout
- Public home: header, hero (quiet, headline on calm paper, live member count, two actions),
  tabbed gallery (Upcoming events, Past events, Announcements, Quiz winners, Info),
  then the existing sections in their current order: highlights reel, spotlight, templates
  and tools, who we are, core team, join steps, collaborate band, footer with the giant wordmark.
- Widths checked at 1440, 768 and 390 before any milestone is called done.
- Admin: left sidebar on desktop, top tabs on mobile. Tables become stacked rows under 768px.
  Every screen has loading, empty and error states.

## Email (React Email, 5 templates)
Freebuff-style letterhead for all five: a white rounded card on a soft pale background,
the big Notion @ FUTMINNA lockup at the top, one clear action button, plain footer with
unsubscribe. Templates: announcement, event invite, winners/celebration, welcome with
member ID, event reminder. Every send also has a plain-text version.

## Unslop audit of the current site (2026-12-03, before)
Light slop, polish mode. The brand system is consistent, so the direction comes from it.
Findings: trophy emoji as the spotlight icon; star glyphs used as decoration in the strip
and the next-event badge; uppercase tracked kickers on nearly every section; off-grid
spacing values (12.5px, 13px, 18px paddings); hover lift-and-grow shadows on every card;
several bright moments competing on one screen (gold medal, gold badge, green chips, strip);
"Made with ♡" footer flourish. All are fixed in the rebuild per the rules above, except the
footer wordmark fade, which the owner asked for directly.
