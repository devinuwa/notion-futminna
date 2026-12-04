import nodemailer, { type Transporter } from "nodemailer";

// Provider-agnostic sending. Today the transport is Gmail SMTP via
// Nodemailer; swapping to Resend later means replacing createTransport()
// only — every caller uses sendEmail().
//
// LIVE SENDING IS BLOCKED until the owner adds a Gmail App Password:
// if GMAIL_APP_PASSWORD is empty, sendEmail reports "not-configured" and
// the caller records the campaign as queued instead of sending.

export interface SendResult {
  sent: boolean;
  reason?: "not-configured" | "error";
  error?: string;
}

export function emailConfigured(): boolean {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

let transporter: Transporter | null = null;
function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });
  }
  return transporter;
}

export async function sendEmail(args: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<SendResult> {
  if (!emailConfigured()) return { sent: false, reason: "not-configured" };
  try {
    await getTransporter().sendMail({
      from: `Notion @ FUTMINNA <${process.env.GMAIL_USER}>`,
      to: args.to,
      subject: args.subject,
      html: args.html,
      text: args.text,
    });
    return { sent: true };
  } catch (e) {
    return {
      sent: false,
      reason: "error",
      error: e instanceof Error ? e.message : "send failed",
    };
  }
}

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Gmail daily cap for this app (owner's rule): at most 400 recipients per
// day; the rest of a campaign queues for the next day.
export const DAILY_CAP = 400;
export const BATCH_SIZE = 20;
export const BATCH_DELAY_MS = 1500;
