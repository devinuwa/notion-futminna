import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import EventRegisterForm from "@/components/EventRegisterForm";
import WhatsAppShare from "@/components/WhatsAppShare";
import EventGallery from "@/components/EventGallery";
import { getEventBySlug } from "@/lib/data";
import { formatEventDate, formatEventTime } from "@/lib/format";
import { photoUrl } from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();
  const flyer = photoUrl(event.flyer_path);
  const galleryImages = (event.gallery_paths || [])
    .map((p) => photoUrl(p))
    .filter((u): u is string => Boolean(u));

  return (
    <div className="py-10">
      <Link href="/#events" className="font-bold text-green hover:underline">
        ← All events
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[1.5px] text-green">
            {event.status === "published" ? "Upcoming event" : "Past event"}
            {event.event_type === "online" ? " · Online" : ""}
          </p>
          <h1 className="mt-2 font-display text-[clamp(30px,5vw,44px)] leading-tight">
            {event.title}
          </h1>
          <dl className="mt-4 space-y-1 font-mono text-[15px] leading-relaxed">
            <div>
              <dt className="sr-only">Date</dt>
              <dd>
                {formatEventDate(event.starts_at)} · {formatEventTime(event.starts_at)}
              </dd>
            </div>
            {event.venue && (
              <div>
                <dt className="sr-only">Venue</dt>
                <dd>{event.venue}</dd>
              </div>
            )}
            {event.capacity && (
              <div>
                <dt className="sr-only">Capacity</dt>
                <dd>Capacity: {event.capacity} people</dd>
              </div>
            )}
          </dl>
          {event.description && (
            <p className="mt-4 max-w-[640px] whitespace-pre-line text-[16px] leading-relaxed text-[#2B2B28]">
              {event.description}
            </p>
          )}
          <div className="mt-5">
            <WhatsAppShare event={event} />
          </div>
          {(event.recording_url || event.album_url) && (
            <div className="mt-4 flex flex-wrap gap-3">
              {event.recording_url && (
                <a
                  href={event.recording_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-[10px] bg-green px-4 py-2 text-[15px] font-bold text-white hover:bg-green-deep"
                >
                  Watch the recording
                </a>
              )}
              {event.album_url && (
                <a
                  href={event.album_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-[10px] border border-line bg-card px-4 py-2 text-[15px] font-bold text-green hover:bg-green-soft"
                >
                  View the photo album
                </a>
              )}
            </div>
          )}
          <div className="mt-8">
            <h2 className="mb-4 font-display text-[22px]">Register</h2>
            <EventRegisterForm
              slug={event.slug}
              eventTitle={event.title}
              registrationOpen={event.status === "published"}
            />
          </div>
        </div>
        {flyer && (
          <div>
            <Image
              src={flyer}
              alt={`Flyer for ${event.title}`}
              width={760}
              height={950}
              className="w-full rounded-[12px] border border-line"
            />
          </div>
        )}
      </div>
      {galleryImages.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-[22px]">Photos from the event</h2>
          <EventGallery images={galleryImages} title={event.title} />
        </section>
      )}
    </div>
  );
}
