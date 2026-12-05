// A member reference is what a member types to identify themselves: their
// member code (NFM-26-0001) or the email they registered with. Normalising
// here keeps the lookup route and the register route consistent.

import { isMemberCode } from "@/lib/member-code";

export type MemberRef =
  | { kind: "code"; value: string }
  | { kind: "email"; value: string };

export function normaliseMemberRef(input: string): MemberRef | null {
  const ref = input.trim();
  if (!ref) return null;
  if (isMemberCode(ref)) return { kind: "code", value: ref.toUpperCase() };
  const email = ref.toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { kind: "email", value: email };
  }
  return null;
}

// "500" reads better as "500 level" in member-facing copy.
export function levelLabel(level: string | null | undefined): string | null {
  if (!level) return null;
  const v = String(level).trim();
  if (!v) return null;
  return /^\d+$/.test(v) ? `${v} level` : v;
}
