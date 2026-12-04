import { describe, expect, it } from "vitest";
import {
  checkinReasonMessage,
  checkinWindowState,
  decideCheckin,
} from "@/lib/checkin";

// Event starts 2026-12-10T13:00:00Z in these tests.
const START = new Date("2026-12-10T13:00:00Z");
const hours = (h: number) => new Date(START.getTime() + h * 60 * 60 * 1000);

describe("checkinWindowState — opens 2h before, closes 4h after the start", () => {
  it("is 'before' more than 2 hours ahead", () => {
    expect(checkinWindowState(START, hours(-2.5))).toBe("before");
    expect(checkinWindowState(START, hours(-24))).toBe("before");
  });

  it("opens exactly 2 hours before", () => {
    expect(checkinWindowState(START, hours(-2))).toBe("open");
  });

  it("is open at the start time and during the event", () => {
    expect(checkinWindowState(START, hours(0))).toBe("open");
    expect(checkinWindowState(START, hours(2))).toBe("open");
  });

  it("is still open exactly 4 hours after", () => {
    expect(checkinWindowState(START, hours(4))).toBe("open");
  });

  it("is 'closed' after the window", () => {
    expect(checkinWindowState(START, hours(4.5))).toBe("closed");
    expect(checkinWindowState(START, hours(48))).toBe("closed");
  });
});

describe("decideCheckin", () => {
  const fresh = { checked_in_at: null };

  it("allows a first check-in inside the window", () => {
    expect(
      decideCheckin({ registration: fresh, eventStartsAt: START, now: hours(0) }),
    ).toEqual({ ok: true });
  });

  it("refuses a double check-in (already)", () => {
    const done = { checked_in_at: hours(0).toISOString() };
    expect(
      decideCheckin({ registration: done, eventStartsAt: START, now: hours(1) }),
    ).toEqual({ ok: false, reason: "already" });
  });

  it("refuses a double check-in even for admins", () => {
    const done = { checked_in_at: hours(0).toISOString() };
    expect(
      decideCheckin({
        registration: done,
        eventStartsAt: START,
        now: hours(30),
        byAdmin: true,
      }),
    ).toEqual({ ok: false, reason: "already" });
  });

  it("refuses public check-in before the window opens", () => {
    expect(
      decideCheckin({ registration: fresh, eventStartsAt: START, now: hours(-3) }),
    ).toEqual({ ok: false, reason: "before" });
  });

  it("refuses public check-in after the window closes", () => {
    expect(
      decideCheckin({ registration: fresh, eventStartsAt: START, now: hours(5) }),
    ).toEqual({ ok: false, reason: "closed" });
  });

  it("lets admins check in at any time", () => {
    expect(
      decideCheckin({
        registration: fresh,
        eventStartsAt: START,
        now: hours(-24),
        byAdmin: true,
      }),
    ).toEqual({ ok: true });
    expect(
      decideCheckin({
        registration: fresh,
        eventStartsAt: START,
        now: hours(24),
        byAdmin: true,
      }),
    ).toEqual({ ok: true });
  });

  it("reports not-found for a missing registration", () => {
    expect(
      decideCheckin({ registration: null, eventStartsAt: START, now: hours(0) }),
    ).toEqual({ ok: false, reason: "not-found" });
  });
});

describe("checkinReasonMessage", () => {
  it("gives a friendly message for every refusal", () => {
    for (const reason of ["already", "before", "closed", "not-found"] as const) {
      const msg = checkinReasonMessage(reason);
      expect(msg.length).toBeGreaterThan(10);
    }
    expect(checkinReasonMessage("before")).toContain("2 hours");
  });
});
