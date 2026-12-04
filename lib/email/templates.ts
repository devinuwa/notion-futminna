import { render } from "@react-email/render";
import { createElement } from "react";
import AnnouncementEmail from "@/emails/announcement";
import EventInviteEmail from "@/emails/event-invite";
import EventReminderEmail from "@/emails/event-reminder";
import WinnersEmail from "@/emails/winners";
import WelcomeEmail from "@/emails/welcome";
import { SITE_URL } from "@/emails/_layout";

export const TEMPLATE_IDS = [
  "announcement",
  "event-invite",
  "event-reminder",
  "winners",
  "welcome",
] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const TEMPLATE_LABELS: Record<TemplateId, string> = {
  announcement: "Announcement",
  "event-invite": "Event invite",
  "event-reminder": "Event reminder",
  winners: "Winners / celebration",
  welcome: "Welcome (new member)",
};

export function unsubscribeUrlFor(email: string): string {
  return `${SITE_URL}/unsubscribe?email=${encodeURIComponent(email)}`;
}

export interface RenderedEmail {
  html: string;
  text: string;
}

// Renders a template with per-recipient data. `data` fields depend on the
// template; unknown fields are ignored by templates that do not use them.
export async function renderTemplate(
  template: TemplateId,
  data: Record<string, unknown>,
  recipientEmail: string,
): Promise<RenderedEmail> {
  const unsub = unsubscribeUrlFor(recipientEmail);
  const s = (k: string, fallback = "") =>
    typeof data[k] === "string" ? (data[k] as string) : fallback;

  let element: React.ReactElement;
  switch (template) {
    case "announcement":
      element = createElement(AnnouncementEmail, {
        title: s("title", "Community announcement"),
        body: s("body"),
        ctaLabel: s("ctaLabel") || undefined,
        ctaUrl: s("ctaUrl") || undefined,
        unsubscribeUrl: unsub,
      });
      break;
    case "event-invite":
      element = createElement(EventInviteEmail, {
        eventTitle: s("eventTitle", "Community event"),
        description: s("description"),
        whenText: s("whenText"),
        venue: s("venue"),
        slug: s("slug"),
        unsubscribeUrl: unsub,
      });
      break;
    case "event-reminder":
      element = createElement(EventReminderEmail, {
        eventTitle: s("eventTitle", "Community event"),
        whenText: s("whenText"),
        venue: s("venue"),
        slug: s("slug"),
        ticketCode: s("ticketCode") || undefined,
        unsubscribeUrl: unsub,
      });
      break;
    case "winners":
      element = createElement(WinnersEmail, {
        winnerName: s("winnerName", "Our winner"),
        quizTitle: s("quizTitle", "Quiz night"),
        points: typeof data.points === "number" ? data.points : Number(data.points) || 0,
        body: s("body") || undefined,
        unsubscribeUrl: unsub,
      });
      break;
    case "welcome": {
      const rawLevel = s("level");
      element = createElement(WelcomeEmail, {
        firstName: s("firstName", "friend"),
        fullName: s("fullName") || s("name", "New member"),
        memberCode: s("memberCode"),
        department: s("department", "Mechatronics Engineering"),
        level: /^\d+$/.test(rawLevel) ? `${rawLevel} level` : rawLevel || "300 level",
        unsubscribeUrl: unsub,
      });
      break;
    }
  }
  const html = await render(element);
  const text = await render(element, { plainText: true });
  return { html, text };
}

export function defaultSubject(
  template: TemplateId,
  data: Record<string, unknown>,
): string {
  const s = (k: string) => (typeof data[k] === "string" ? (data[k] as string) : "");
  switch (template) {
    case "announcement":
      return s("title") || "Announcement from Notion @ FUTMINNA";
    case "event-invite":
      return `You are invited: ${s("eventTitle") || "our next event"}`;
    case "event-reminder":
      return `Reminder: ${s("eventTitle") || "your event"} is coming up`;
    case "winners":
      return `${s("winnerName") || "We have a winner"} won ${s("quizTitle") || "the quiz"}`;
    case "welcome":
      return "Welcome to Notion @ FUTMINNA. Here is your member ID";
  }
}
