import { createAuthClient } from "@/lib/supabase/server";

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminEmails().includes(email.toLowerCase());
}

// Friendly display names for the allowlisted admins (the core team is
// public on the site). Falls back to the raw email for anyone unlisted.
const ADMIN_LABELS: Record<string, string> = {
  "inuwamuhammad930@gmail.com": "Inuwa — Technical Lead",
  "ufidfarooq@gmail.com": "Ibrahim Danjuma — Campus Lead",
  "peterapeh18@gmail.com": "Peter Apeh — Co-Lead",
};

export function adminLabel(email: string): string {
  return ADMIN_LABELS[email.toLowerCase()] || email;
}

// Returns the signed-in admin's email, or null. Every admin page and API
// route must call this (or requireAdmin) before doing anything.
export async function getAdminEmail(): Promise<string | null> {
  const supabase = await createAuthClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email || !isAdminEmail(user.email)) return null;
  return user.email;
}

export async function requireAdmin(): Promise<string> {
  const email = await getAdminEmail();
  if (!email) throw new Error("UNAUTHORIZED");
  return email;
}
