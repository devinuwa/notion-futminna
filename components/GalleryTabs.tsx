"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { AnnouncementRow, EventRow, QuizWinnerRow } from "@/lib/types";
import { formatDay, formatEventDate, formatEventTime } from "@/lib/format";
import { photoUrl } from "@/lib/supabase/public";
import WhatsAppShare from "@/components/WhatsAppShare";

const TABS = ["Upcoming", "Past events", "Announcements", "Quiz winners", "Info"] as const;
type Tab = (typeof TABS)[number];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

function EventCard({ event }: { event: EventRow }) {
  const flyer = photoUrl(event.flyer_path);
  return (
    <article className="flex flex-col self-start rounded-[14px] border border-line bg-card p-5">
      {flyer && (
        <Image
          src={flyer}
          alt={`Flyer for ${event.title}`}
          width={640}
          height={400}
          className="mb-4 w-full rounded-[10px] border border-line object-cover"
        />
      )}
      <p className="font-mono text-[13px] font-bold text-green">
        {formatEventDate(event.starts_at)} · {formatEventTime(event.starts_at)}
      </p>
      <h3 className="mt-2 text-[19px] font-bold leading-snug">{event.title}</h3>
      {event.description && (
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{event.description}</p>
      )}
      {event.venue && (
        <p className="mt-2 text-[13px] text-muted">{event.venue}</p>
      )}
      <div className="mt-4 flex items-center gap-5">
        <Link
          href={`/e/${event.slug}`}
          className="font-bold text-green hover:underline"
        >
          {event.status === "published" ? "Register →" : "See details →"}
        </Link>
        <WhatsAppShare event={event} variant="link" />
      </div>
    </article>
  );
}

function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[14px] border border-dashed border-line bg-card p-6 text-[15px] text-muted">
      {children}
    </div>
  );
}

export default function GalleryTabs({
  upcoming,
  past,
  announcements,
  winners,
}: {
  upcoming: EventRow[];
  past: EventRow[];
  announcements: AnnouncementRow[];
  winners: QuizWinnerRow[];
}) {
  const [active, setActive] = useState<Tab>("Upcoming");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (idx + 1) % TABS.length;
    if (e.key === "ArrowLeft") next = (idx - 1 + TABS.length) % TABS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = TABS.length - 1;
    if (next !== null) {
      e.preventDefault();
      setActive(TABS[next]);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Community gallery"
        className="flex gap-2 overflow-x-auto pb-2"
      >
        {TABS.map((tab, i) => (
          <button
            key={tab}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            id={`tab-${i}`}
            aria-selected={active === tab}
            aria-controls={`panel-${i}`}
            tabIndex={active === tab ? 0 : -1}
            onClick={() => setActive(tab)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`whitespace-nowrap rounded-full border border-line px-4 py-2.5 text-[13px] font-semibold ${
              active === tab ? "bg-ink text-white" : "bg-card text-ink hover:bg-green-soft"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${TABS.indexOf(active)}`} aria-labelledby={`tab-${TABS.indexOf(active)}`} className="mt-4">
        {active === "Upcoming" &&
          (upcoming.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {upcoming.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          ) : (
            <EmptyNote>
              No upcoming event is on the calendar yet. New events are announced
              first in the WhatsApp community. Join and you will not miss the
              next one.
            </EmptyNote>
          ))}

        {active === "Past events" &&
          (past.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {past.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          ) : (
            <EmptyNote>Past events will appear here after they run.</EmptyNote>
          ))}

        {active === "Announcements" &&
          (announcements.length ? (
            <div className="grid gap-4 md:grid-cols-3">
              {announcements.map((a) => (
                <article
                  key={a.id}
                  className="rounded-[14px] border border-line bg-card p-5"
                >
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-green">
                    {a.kind} · {formatDay(a.published_at)}
                    {a.pinned ? " · Pinned" : ""}
                  </p>
                  <h3 className="mt-2 text-[17px] font-bold leading-snug">{a.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{a.body}</p>
                </article>
              ))}
            </div>
          ) : (
            <EmptyNote>Announcements from the core team will appear here.</EmptyNote>
          ))}

        {active === "Quiz winners" &&
          (winners.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {winners.map((w) => {
                const photo = photoUrl(w.photo);
                return (
                  <article
                    key={w.id}
                    className="flex items-center gap-4 rounded-[14px] border border-line bg-card p-5"
                  >
                    {photo ? (
                      <Image
                        src={photo}
                        alt={`Portrait of ${w.name}`}
                        width={84}
                        height={84}
                        className="h-[84px] w-[84px] rounded-full border border-line object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-full border border-line bg-gold font-display text-[22px]"
                      >
                        {initials(w.name)}
                      </div>
                    )}
                    <div>
                      <h3 className="font-display text-[20px]">{w.name}</h3>
                      <p className="mt-1 text-[15px] text-muted">
                        <b className="text-ink">{w.quiz_title}</b> · {w.points} points ·{" "}
                        {formatDay(w.date)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyNote>Quiz winners will be celebrated here.</EmptyNote>
          ))}

        {active === "Info" && (
          <div className="rounded-[14px] border border-line bg-card p-6">
            <h3 className="font-display text-[22px]">Good to know</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
              <li>
                Membership is free and open to every FUTMinna student, in every
                department and at every level. <Link className="font-bold text-green hover:underline" href="/join">Register as a member</Link> to
                get your member ID.
              </li>
              <li>
                Each event page shows its own venue. Events are announced on
                this page and in the WhatsApp community.
              </li>
              <li>
                At the door, show your ticket code or member ID and the
                event&apos;s check-in code. Check-in opens 2 hours before an
                event starts.
              </li>
              <li>
                Questions or collaboration requests:{" "}
                <a className="font-bold text-green hover:underline" href="mailto:notionfutminna@gmail.com">
                  notionfutminna@gmail.com
                </a>
                .
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
