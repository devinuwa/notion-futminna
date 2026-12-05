import { describe, expect, it } from "vitest";
import { buildWhatsAppShareUrl } from "@/lib/share";

describe("buildWhatsAppShareUrl", () => {
  it("builds an upcoming-event invite with venue and link", () => {
    const url = buildWhatsAppShareUrl({
      title: "Build Session",
      slug: "build-session",
      dateLabel: "Saturday, 20 December 2026",
      venue: "Window on America, FUTMinna Main Library",
      upcoming: true,
    });
    expect(url.startsWith("https://wa.me/?text=")).toBe(true);
    const text = decodeURIComponent(url.slice("https://wa.me/?text=".length));
    expect(text).toContain("Join us at Build Session");
    expect(text).toContain("Window on America");
    expect(text).toContain(
      "https://notion-futminna.vercel.app/e/build-session",
    );
    expect(text).not.toContain("—");
  });

  it("builds a past-event recap link without a venue", () => {
    const url = buildWhatsAppShareUrl({
      title: "Showdown",
      slug: "showdown",
      dateLabel: "Friday, 28 November 2026",
      upcoming: false,
    });
    const text = decodeURIComponent(url.slice("https://wa.me/?text=".length));
    expect(text).toContain("See what happened at Showdown");
  });
});
