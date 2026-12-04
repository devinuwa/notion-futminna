# PRODUCT.md — Notion @ FUTMINNA Website

## What this is
The public home and working system of Notion @ FUTMINNA, the Notion student community at the
Federal University of Technology, Minna (FUTMinna), Niger State, Nigeria. It shows events,
announcements and quiz winners, registers members and event attendees, checks people in at
the door, and lets the core team run all of it from an admin dashboard.

## Users
- **FUTMinna students** (the main audience): mostly on Android phones, often on slow or
  costly data. They come to see the next event, register, and show their member ID or ticket.
- **Community managers** (Campus Lead, Co-Lead, Technical Lead and other admins): run events
  from phones and laptops, at the venue and on the move. The admin is a tool: calm, dense,
  fast, mobile-friendly. No decoration that slows a check-in line down.
- **Guests and partners**: lecturers, sponsors and other communities checking who we are.

## Jobs to be done
1. A student hears about an event on WhatsApp, opens the link, registers in under a minute.
2. A new member joins once, gets a permanent member ID (NFM-26-0001 style) and a digital ID card.
3. At the venue, an admin checks people in by QR scan or a short code, with no double entries.
4. An admin posts an announcement or a quiz winner and it appears on the public site at once.
5. An admin emails all members, or one filtered group, from branded templates, within Gmail limits.

## Direction (Unslop five lines)
- **Product.** The home of Notion @ FUTMINNA: events, members, winners and tools for FUTMinna students.
- **Character.** Bold, warm, hands-on. Workshop energy, not corporate polish.
- **World.** Paper, ink and the Notion page. A student's notebook, the library hall at Window on America.
- **Moments.** Event flyers and the photo reel carry the colour and the craft. Everything else stays quiet paper and ink.
- **Signature.** The Notion cube, and the giant fading NOTION @ FUTMINNA wordmark at the foot of the page.

## Rules that never bend
- Public pages must be fast on a cheap Android phone: server-rendered, small images, no heavy JS.
- The live member count comes from the database, never a typed-in number.
- Personal data stays minimal: name, email, phone, department, level, photo. A privacy note sits
  on the join form, and a member can ask for deletion and get it.
- Admin access is an allowlist of emails only. Service-role keys never reach the browser.
- Existing content, copy and assets from the current site carry over. Nothing is deleted silently.

## Success looks like
- Lighthouse 90+ on public pages.
- Registration and check-in work fully on a 390px phone screen.
- The team stops using three external forms (Notion form, Luma, Google Forms) for daily work.
