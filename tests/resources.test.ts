import { describe, expect, it } from "vitest";
import { LEARNING_PATH, TEMPLATE_GROUPS } from "@/lib/resources";

describe("resources data", () => {
  it("has a four level learning path, each with resources", () => {
    expect(LEARNING_PATH).toHaveLength(4);
    for (const level of LEARNING_PATH) {
      expect(level.resources.length).toBeGreaterThan(0);
    }
  });

  it("covers all six template audiences", () => {
    expect(TEMPLATE_GROUPS.map((g) => g.audience)).toEqual([
      "Students",
      "Developers",
      "Community managers",
      "Product managers",
      "Designers",
      "Automation",
    ]);
    for (const group of TEMPLATE_GROUPS) {
      expect(group.templates.length).toBeGreaterThan(0);
    }
  });

  it("every link is https and every entry is complete", () => {
    const all = [
      ...LEARNING_PATH.flatMap((l) => l.resources),
      ...TEMPLATE_GROUPS.flatMap((g) => g.templates),
    ];
    expect(all.length).toBeGreaterThan(20);
    for (const r of all) {
      expect(r.url.startsWith("https://")).toBe(true);
      expect(r.title.length).toBeGreaterThan(2);
      expect(r.description.length).toBeGreaterThan(10);
      expect(["Free", "Paid"]).toContain(r.cost);
    }
  });

  it("includes Notion Academy in the learning path", () => {
    const urls = LEARNING_PATH.flatMap((l) =>
      l.resources.map((r) => r.url),
    );
    expect(urls.some((u) => u.includes("academy.notion.com"))).toBe(true);
  });
});
