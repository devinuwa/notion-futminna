// Share links for events. WhatsApp is how the community actually passes
// things around, so every event gets a one-tap share with the details
// and the registration link already written out.

export const SITE_ORIGIN = "https://notion-futminna.vercel.app";

export function buildWhatsAppShareUrl(args: {
  title: string;
  slug: string;
  dateLabel: string;
  venue?: string | null;
  upcoming: boolean;
}): string {
  const url = `${SITE_ORIGIN}/e/${args.slug}`;
  const where = args.venue ? ` at ${args.venue}` : "";
  const text = args.upcoming
    ? `Join us at ${args.title} on ${args.dateLabel}${where}. Register here: ${url}`
    : `See what happened at ${args.title} on ${args.dateLabel}${where}: ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
