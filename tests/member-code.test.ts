import { describe, expect, it } from "vitest";
import {
  formatMemberCode,
  isMemberCode,
  parseMemberCode,
} from "@/lib/member-code";

describe("formatMemberCode", () => {
  it("formats the canonical shape NFM-26-0001", () => {
    expect(formatMemberCode(2026, 1)).toBe("NFM-26-0001");
  });

  it("zero-pads the sequence to four digits", () => {
    expect(formatMemberCode(2026, 42)).toBe("NFM-26-0042");
    expect(formatMemberCode(2026, 999)).toBe("NFM-26-0999");
  });

  it("uses the two-digit year", () => {
    expect(formatMemberCode(2031, 7)).toBe("NFM-31-0007");
  });

  it("keeps sequences above 9999 readable", () => {
    expect(formatMemberCode(2026, 12345)).toBe("NFM-26-12345");
  });

  it("produces unique codes for unique sequence values (the concurrency contract)", () => {
    // The Postgres sequence hands out each value once, atomically, inside
    // the insert trigger — so distinct seq values must map to distinct
    // codes, with no formatting collisions.
    const codes = new Set<string>();
    for (let seq = 1; seq <= 5000; seq += 1) {
      codes.add(formatMemberCode(2026, seq));
    }
    expect(codes.size).toBe(5000);
  });
});

describe("parseMemberCode", () => {
  it("parses a canonical code", () => {
    expect(parseMemberCode("NFM-26-0001")).toEqual({ year: 2026, seq: 1 });
  });

  it("is case-insensitive and trims whitespace", () => {
    expect(parseMemberCode("  nfm-26-0042 ")).toEqual({ year: 2026, seq: 42 });
  });

  it("round-trips with formatMemberCode", () => {
    for (const seq of [1, 9, 10, 99, 100, 1000, 2026]) {
      expect(parseMemberCode(formatMemberCode(2026, seq))).toEqual({
        year: 2026,
        seq,
      });
    }
  });

  it("rejects malformed codes", () => {
    for (const bad of ["", "NFM-26", "NFM-2026-0001", "XYZ-26-0001", "NFM-26-ABCD", "NFM--0001"]) {
      expect(parseMemberCode(bad)).toBeNull();
    }
  });
});

describe("isMemberCode", () => {
  it("distinguishes member codes from ticket codes and emails", () => {
    expect(isMemberCode("NFM-26-0001")).toBe(true);
    expect(isMemberCode("NF-TKT-7K2M9P")).toBe(false);
    expect(isMemberCode("someone@example.com")).toBe(false);
  });
});
