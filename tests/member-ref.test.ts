import { describe, expect, it } from "vitest";
import { levelLabel, normaliseMemberRef } from "@/lib/member-ref";

describe("normaliseMemberRef", () => {
  it("accepts a member code and uppercases it", () => {
    expect(normaliseMemberRef(" nfm-26-0001 ")).toEqual({
      kind: "code",
      value: "NFM-26-0001",
    });
  });

  it("accepts an email and lowercases it", () => {
    expect(normaliseMemberRef("Suleiman@Example.com")).toEqual({
      kind: "email",
      value: "suleiman@example.com",
    });
  });

  it("rejects blanks and junk", () => {
    expect(normaliseMemberRef("")).toBeNull();
    expect(normaliseMemberRef("   ")).toBeNull();
    expect(normaliseMemberRef("not a ref")).toBeNull();
    expect(normaliseMemberRef("NFM-26")).toBeNull();
  });
});

describe("levelLabel", () => {
  it("turns a numeric level into words", () => {
    expect(levelLabel("500")).toBe("500 level");
  });

  it("passes through non-numeric levels and empty values", () => {
    expect(levelLabel("Graduated")).toBe("Graduated");
    expect(levelLabel("")).toBeNull();
    expect(levelLabel(null)).toBeNull();
    expect(levelLabel(undefined)).toBeNull();
  });
});
