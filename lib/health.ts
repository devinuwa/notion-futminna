import { createClient } from "@supabase/supabase-js";

export async function checkHealth() {
  const checks: Record<string, string> = { site: "ok" };
  let healthy = true;
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("supabase env missing");
    const supabase = createClient(url, key);
    const { error } = await supabase.from("member_count").select("*").limit(1);
    if (error) throw error;
    checks.database = "ok";
  } catch (e) {
    healthy = false;
    checks.database = e instanceof Error ? e.message : "error";
  }
  return { healthy, checks };
}

export function healthMessage(healthy: boolean, checks: Record<string, string>) {
  if (healthy) return "✅ Everything is perfect. Notion @ FUTMINNA site and database are healthy, no issues.";
  return `🚨 Issue detected on Notion @ FUTMINNA site\nSite: ${checks.site}\nDatabase: ${checks.database}`;
}
