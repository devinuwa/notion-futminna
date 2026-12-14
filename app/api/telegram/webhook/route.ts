import { NextResponse } from "next/server";
import { checkHealth, healthMessage } from "../../../../lib/health";
export const dynamic = "force-dynamic";

// Telegram webhook: any message to the bot gets a live health reply.
export async function POST(req: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const update = await req.json().catch(() => null);
  const chatId = update?.message?.chat?.id;
  if (!token || !chatId) return NextResponse.json({ ok: true });
  const { healthy, checks } = await checkHealth();
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: healthMessage(healthy, checks) }),
  }).catch(() => null);
  return NextResponse.json({ ok: true });
}
