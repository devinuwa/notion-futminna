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

## UI design and review guidelines (from 7 official systems)

Adopted 26 December 2026. Sources, read for principles only, none of them
replaces this file: Apple Human Interface Guidelines (control size and hit
areas), Google Material adaptive layout, Microsoft Fluent 2 layout,
IBM Carbon spacing, W3C WCAG 2.2 contrast minimum, Atlassian spacing
tokens, Ant Design grid. Where they disagree, the order below decides.

Three levels. **Mandatory** rules fail review if broken. **Recommended**
rules are the default; break one only with a reason written in the commit
or pull request. **Project** rules are ours alone and win over a generic
recommendation from any outside system.

### 1. Spacing and whitespace

- Mandatory: spacing values come from the 4px scale above (4, 8, 12, 16,
  20, 24, 32, 48, 64). No one off pixel values in chrome. This merges
  Fluent, Carbon and Atlassian, which all use a fixed scale with tokens.
- Mandatory: related items sit closer than unrelated items. Grouping is
  done with distance first, before any divider line or box is added.
- Recommended: section padding 40px on phones, 64px above. Card padding
  20 to 24px. Gap between cards 16px, between groups 32px.
- Project: the faint flyer grid background and the bookshelf wood case
  are the two rich surfaces. Everything else stays quiet so they read.

### 2. Alignment and visual hierarchy

- Mandatory: one primary action per screen area. Headline, then one
  supporting sentence, then actions. Nothing competes with the headline.
- Mandatory: text aligns to one left edge per column. Centred text only
  for short section heads and the bookshelf detail line.
- Recommended: hierarchy by size and weight before colour. Green means
  act here, gold means a win, nothing else gets an accent.
- Recommended: Ant grid thinking for card rows, 12 columns on desktop,
  collapsing to 1 column on phones, gutters 16 to 24px. Do not import
  Ant components; this project is Next.js with Tailwind utilities and
  its own components.

### 3. Responsive layout

- Mandatory: check 390, 768 and 1440px before calling page work done.
  No horizontal scroll at any width. Tap targets stay reachable.
- Mandatory: layout adapts, content does not disappear. Material
  canonical layouts in spirit: list and detail stack on phones, sit
  side by side when there is room.
- Recommended: container max width stays as set in globals. Breakpoints
  at 640 and 1024px only, unless a component truly needs one more.
- Project: the bookshelf scales with container units so the whole case
  is visible on a phone, like the reference. Book spines are artwork;
  the opened book modal is the readable, accessible surface.

### 4. Buttons and tap areas

- Mandatory: every interactive element has a hit area of at least
  44 by 44px, even when the visible icon or text is smaller. Apple
  guidance, and it matches our button minimum height.
- Mandatory: visible focus ring on keyboard focus, green, 3px outline
  with offset. Escape closes dialogs. Dialogs trap attention with
  aria-modal, a labelled close button of 44px, and backdrop click.
- Recommended: 8px minimum gap between neighbouring tap targets so a
  thumb cannot hit two at once.
- Project exception, stated plainly: individual book spines on the
  shelf are narrower than 44px because they are a picture of a shelf.
  Every book is still a real button with an aria-label, keyboard focus
  works, and clicking opens the book. Search, filter and add book
  controls are full 44px.

### 5. Colour and text readability

- Mandatory: body text contrast 4.5:1 or better against its background,
  large text 3:1 or better. WCAG 2.2 AA. Muted text #5C5C55 on paper
  passes; anything lighter is decoration, never information.
- Mandatory: colour alone never carries meaning. Status also has a
  word or an icon.
- Recommended: body 15 to 16px, line height 1.5 to 1.65, line length
  under about 70 characters for paragraphs.
- Project: paper, ink, green, gold only, as in Tokens above. No
  gradients in chrome. The bookshelf covers are the one place many
  colours appear, because real books look like that.

### 6. Components and design tokens

- Mandatory: reuse the components and tokens in this file before adding
  new ones. One border colour, one radius set, one type family.
- Mandatory: new spacing, colour or radius values go into tokens first
  (globals.css custom properties or Tailwind theme), then get used.
  Atlassian token discipline, our values.
- Recommended: a component used twice gets extracted. A component used
  once stays in its page.
- Project: Motion is for entrance and scroll reveal only, calm and
  once. No looping, bouncing or hover dance on content. Reduced motion
  turns it off. If a click does something, the result must be visible:
  a book opens, a form submits, a page changes. Animation is never
  the result.

### Review checklist, run after every page change

1. Spacing all on the 4px scale, groups read by distance.
2. One primary action, hierarchy clear at a glance.
3. Screenshots at 390, 768 and 1440px, no horizontal scroll.
4. Tap areas 44px, focus ring visible, keyboard path works.
5. Contrast checked for any new text colour.
6. Tokens reused, no new one off values, no nested cards.
7. Click test: every button does the visible thing it promises.
8. Build, lint and tests pass. Report the actual results.

## Premium landing layer (26 December 2026)

References: ui-catalogue, open-ui, awesome-design-stack,
awesome-inspiration, awesome-ui-libraries, lapa.ninja, landing.gallery,
saasui.design, component.gallery, uilabs.dev, plus Pinterest landing
references. Taken from them: editorial warmth on paper, real community
photography in the hero, honest live counts as proof, one bento feature
row, generous whitespace, soft elevation on landing cards only.
Project rules still win: no gradients in chrome, green means act here,
gold means a win, Motion entrance and reveal only, bookshelf unchanged.
