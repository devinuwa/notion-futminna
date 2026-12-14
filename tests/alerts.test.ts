import { describe, expect, it } from "vitest";
import { sendTelegramAlert, shouldAlert } from "../lib/alerts";

describe("telegram alerts", () => {
  it("dedupes repeat errors inside the window", () => {
    expect(shouldAlert("boom", 1000)).toBe(true);
    expect(shouldAlert("boom", 2000)).toBe(false);
    expect(shouldAlert("boom", 1000 + 11 * 60 * 1000)).toBe(true);
  });
  it("no-ops without env vars", async () => {
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
    await expect(sendTelegramAlert("t", "d")).resolves.toBe(false);
  });
});

import { healthMessage } from "../lib/health";
describe("health message", () => {
  it("says everything is perfect when healthy", () => {
    expect(healthMessage(true, { site: "ok", database: "ok" })).toContain("Everything is perfect");
  });
  it("reports the issue when degraded", () => {
    expect(healthMessage(false, { site: "ok", database: "down" })).toContain("down");
  });
});
