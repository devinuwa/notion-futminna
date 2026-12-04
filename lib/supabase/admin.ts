import { createClient } from "@supabase/supabase-js";
import { fetchWithTimeout } from "./fetch-timeout";

// Service-role client. SERVER ONLY — bypasses RLS. Never import this from a
// client component. Every route using it must do its own authorization first.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: fetchWithTimeout() } },
  );
}
