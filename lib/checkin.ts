// Check-in rules (M6).
//
// Window rule: public self check-in opens 2 hours before the event starts
// and closes 4 hours after the start time. Admin manual check-in is allowed
// at any time (the admin is standing at the door). A registration that is
// already checked in can never be checked in again — the database also has
// the friendly path covered here, and checked_in_at is only ever set once.

export const CHECKIN_OPENS_BEFORE_MS = 2 * 60 * 60 * 1000; // 2 hours
export const CHECKIN_CLOSES_AFTER_MS = 4 * 60 * 60 * 1000; // 4 hours

export type CheckinWindowState = "before" | "open" | "closed";

export function checkinWindowState(
  startsAt: Date | string,
  now: Date = new Date(),
): CheckinWindowState {
  const start = new Date(startsAt).getTime();
  const t = now.getTime();
  if (t < start - CHECKIN_OPENS_BEFORE_MS) return "before";
  if (t > start + CHECKIN_CLOSES_AFTER_MS) return "closed";
  return "open";
}

export type CheckinDecision =
  | { ok: true }
  | { ok: false; reason: "already" | "before" | "closed" | "not-found" };

export function decideCheckin(args: {
  registration: { checked_in_at: string | null } | null;
  eventStartsAt: Date | string;
  now?: Date;
  byAdmin?: boolean;
}): CheckinDecision {
  const { registration, eventStartsAt, now = new Date(), byAdmin = false } = args;
  if (!registration) return { ok: false, reason: "not-found" };
  if (registration.checked_in_at) return { ok: false, reason: "already" };
  if (!byAdmin) {
    const state = checkinWindowState(eventStartsAt, now);
    if (state !== "open") return { ok: false, reason: state };
  }
  return { ok: true };
}

export function checkinReasonMessage(reason: "already" | "before" | "closed" | "not-found"): string {
  switch (reason) {
    case "already":
      return "This ticket has already been checked in.";
    case "before":
      return "Check-in has not opened yet. It opens 2 hours before the event starts.";
    case "closed":
      return "Check-in for this event has closed.";
    case "not-found":
      return "We could not find that ticket or member ID for this event.";
  }
}
