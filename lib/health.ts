import { createClient } from "@supabase/supabase-js";
import { fetchWithTimeout } from "./supabase/fetch-timeout";
import { TtlCache } from "./ttl-cache";

export interface HealthResult {
  healthy: boolean;
  checks: Record<string, string>;
}

async function runHealthCheck(): Promise<HealthResult> {
  const checks: Record<string, string> = { site: "ok" };
  let healthy = true;
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("supabase env missing");
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: fetchWithTimeout() },
    });
    const { error } = await supabase.from("member_count").select("count").limit(1);
    if (error) throw error;
    checks.database = "ok";
  } catch (e) {
    healthy = false;
    checks.database = e instanceof Error ? e.message : "error";
  }
  return { healthy, checks };
}

// The public /api/health route may serve a result up to 5 seconds old so a
// burst of checks does not become a burst of database queries. The
// Telegram monitor and webhook always call checkHealth() with no options,
// which is a fresh check every time, so real degradation is never hidden
// from them.
const healthCache = new TtlCache<HealthResult>(5000);

export async function checkHealth(opts?: { cached?: boolean }): Promise<HealthResult> {
  if (!opts?.cached) return runHealthCheck();
  return healthCache.getOrLoad("health", runHealthCheck);
}

export function healthMessage(healthy: boolean, checks: Record<string, string>) {
  if (healthy) return "✅ Everything is perfect. Notion @ FUTMINNA site and database are healthy, no issues.";
  return `🚨 Issue detected on Notion @ FUTMINNA site\nSite: ${checks.site}\nDatabase: ${checks.database}`;
}
