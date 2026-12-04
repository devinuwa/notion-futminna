import { randomBytes } from "node:crypto";

// Unambiguous alphabet (no 0/O, 1/I/L) for codes people read out loud.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateCode(length = 8): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function generateTicketCode(): string {
  return `NF-${generateCode(8)}`;
}

export function generateCheckinCode(): string {
  // Six digits, easy to read out at a venue door.
  const n = randomBytes(4).readUInt32BE(0) % 1_000_000;
  return n.toString().padStart(6, "0");
}

export function normalizeCode(input: string): string {
  return input.trim().toUpperCase().replace(/[\s-]/g, "");
}

export function codesMatch(a: string, b: string): boolean {
  return normalizeCode(a) === normalizeCode(b);
}
