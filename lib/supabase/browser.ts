"use client";

import { createBrowserClient } from "@supabase/ssr";

// Browser client (anon key). Used for realtime subscriptions and the admin
// sign-in form. RLS still applies to everything it touches.
export function createBrowserSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
