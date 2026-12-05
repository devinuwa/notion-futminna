import { describe, expect, it } from "vitest";
import {
  placeLabel,
  pointsForAnswer,
  rankAttempts,
  slugifyTitle,
  type RankedAttempt,
} from "@/lib/quiz";

describe("pointsForAnswer", () => {
  it("gives 1000 for an instant correct answer and 500 at the limit", () => {
    expect(pointsForAnswer(true, 0, 15)).toBe(1000);
    expect(pointsForAnswer(true, 15000, 15)).toBe(500);
    expect(pointsForAnswer(true, 7500, 15)).toBe(750);
  });

  it("gives 0 for a wrong answer and clamps overtime", () => {
    expect(pointsForAnswer(false, 100, 15)).toBe(0);
    expect(pointsForAnswer(true, 999999, 15)).toBe(500);
  });
});

describe("slugifyTitle", () => {
  it("slugifies titles and falls back to quiz", () => {
    expect(slugifyTitle("Student OS Recap Night!")).toBe(
      "student-os-recap-night",
    );
    expect(slugifyTitle("  --  ")).toBe("quiz");
  });
});

describe("rankAttempts", () => {
  const mk = (p: Partial<RankedAttempt>): RankedAttempt => ({
    id: Math.random().toString(36).slice(2),
    player_name: "P",
    member_id: null,
    score: 0,
    correct_count: 0,
    total_time_ms: 0,
    finished_at: null,
    ...p,
  });

  it("ranks by score, then correct count, then speed", () => {
    const a = mk({ player_name: "A", score: 900, correct_count: 2, total_time_ms: 5000 });
    const b = mk({ player_name: "B", score: 900, correct_count: 2, total_time_ms: 3000 });
    const c = mk({ player_name: "C", score: 1200, correct_count: 1, total_time_ms: 9000 });
    const ranked = rankAttempts([a, b, c]);
    expect(ranked.map((r) => r.player_name)).toEqual(["C", "B", "A"]);
  });
});

describe("placeLabel", () => {
  it("labels the podium", () => {
    expect(placeLabel(1)).toBe("1ST");
    expect(placeLabel(2)).toBe("2ND");
    expect(placeLabel(3)).toBe("3RD");
    expect(placeLabel(7)).toBe("7TH");
  });
});
