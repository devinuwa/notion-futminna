import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";

// One-time setup: registers this site as the bot webhook using the
// server-side token. Visit once after deploy.
export async function GET() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return NextResponse.json({ ok: false, error: "token env missing" }, { status: 500 });
  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://notion-futminna.vercel.app/api/telegram/webhook" }),
  });
  const data = await res.json().catch(() => ({}));
  return NextResponse.json({ ok: Boolean(data.ok), description: data.description ?? null });
}
