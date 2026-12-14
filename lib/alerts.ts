// Telegram error alerts for Notion @ FUTMINNA site.
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (set in Vercel Production).
// No-ops silently when env vars are missing, so local dev stays quiet.
const seen = new Map<string, number>();
const WINDOW_MS = 10 * 60 * 1000;

export function shouldAlert(key: string, now = Date.now()): boolean {
  const last = seen.get(key);
  if (last && now - last < WINDOW_MS) return false;
  seen.set(key, now);
  return true;
}

export async function sendTelegramAlert(title: string, detail: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  if (!shouldAlert(title + detail.slice(0, 120))) return false;
  const text = `🚨 Notion @ FUTMINNA site error\n\n${title}\n${detail}`.slice(0, 3500);
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
