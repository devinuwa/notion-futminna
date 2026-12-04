import Link from "next/link";
import { notFound } from "next/navigation";
import CheckinForm from "@/components/CheckinForm";
import { getEventBySlug } from "@/lib/data";
import { formatEventDate, formatEventTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CheckinPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  return (
    <div className="mx-auto max-w-[560px] py-10">
      <p className="text-[13px] font-bold tracking-wide text-green uppercase">
        Event check-in
      </p>
      <h1 className="mt-2 font-display text-[30px] leading-tight sm:text-[36px]">
        {event.title}
      </h1>
      <p className="mt-2 font-mono text-[14px] text-muted">
        {formatEventDate(event.starts_at)} · {formatEventTime(event.starts_at)}
        {event.venue ? ` · ${event.venue}` : ""}
      </p>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">
        Check-in opens 2 hours before the event starts and closes 4 hours
        after it starts. Enter your member ID or ticket code, plus the event
        check-in code shown on the poster at the door.
      </p>
      <div className="mt-6">
        <CheckinForm slug={slug} />
      </div>
      <p className="mt-6 text-[14px] text-muted">
        Not registered yet?{" "}
        <Link href={`/e/${slug}`} className="font-bold text-green underline">
          Register for this event
        </Link>
      </p>
    </div>
  );
}
