import { createClient } from "@supabase/supabase-js";
import { fetchWithTimeout } from "./fetch-timeout";

// Anon client for public reads (RLS-limited). Safe in server components.
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false }, global: { fetch: fetchWithTimeout() } },
  );
}

// Public URL for a file in the `photos` storage bucket.
export function photoUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/")) return path; // local public asset
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/photos/${path}`;
}

// Site images shipped with the repo (also mirrored in the photos bucket
// under the site/ prefix for deployments where binaries are not in git).
export function siteAsset(name: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return `/assets/${name}`;
  return `${base}/storage/v1/object/public/photos/site/${name}`;
}
