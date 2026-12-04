// Member codes look like NFM-26-0001: prefix, two-digit year, zero-padded
// sequence. The sequence itself lives in Postgres (member_code_seq) and is
// allocated inside the insert trigger, so allocation is atomic and two
// simultaneous joins can never receive the same code. These helpers cover
// the format side and are unit-tested.

export function formatMemberCode(year: number, seq: number): string {
  const yy = String(year % 100).padStart(2, "0");
  const n = String(Math.trunc(seq)).padStart(4, "0");
  return `NFM-${yy}-${n}`;
}

export function parseMemberCode(
  code: string,
): { year: number; seq: number } | null {
  const m = code.trim().toUpperCase().match(/^NFM-(\d{2})-(\d{4,})$/);
  if (!m) return null;
  return { year: 2000 + Number(m[1]), seq: Number(m[2]) };
}

export function isMemberCode(input: string): boolean {
  return parseMemberCode(input) !== null;
}
