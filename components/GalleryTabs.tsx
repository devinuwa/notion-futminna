"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { AnnouncementRow, EventRow, QuizWinnerRow } from "@/lib/types";
import { formatDay, formatEventDate, formatEventTime } from "@/lib/format";
import { photoUrl } from "@/lib/supabase/public";
import WhatsAppShare from "@/components/WhatsAppShare";
import { LEARNING_PATH, TEMPLATE_GROUPS } from "@/lib/resources";

const TABS = ["Upcoming", "Past events", "Announcements", "Quiz winners", "Resources", "Info"] as const;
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
    <article className="relative flex flex-col self-start overflow-hidden rounded-[14px] border border-line bg-card">
      {event.event_type === "online" && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-green-tint px-2.5 py-1 font-mono text-[11px] font-bold text-ink">
          ONLINE
        </span>
      )}
      {flyer ? (
        <Image
          src={flyer}
          alt={`Flyer for ${event.title}`}
          width={960}
          height={600}
          className="aspect-[16/10] w-full object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex aspect-[16/10] w-full flex-col justify-between bg-paper p-5"
          style={{
            backgroundImage:
              "radial-gradient(#E3E1DC 1.5px, transparent 1.5px)",
            backgroundSize: "22px 22px",
          }}
        >
          <p className="font-mono text-[12px] font-bold uppercase tracking-[2px] text-green">
            Notion @ FUTMINNA
          </p>
          <p className="font-display text-[26px] leading-tight">{event.title}</p>
        </div>
      )}
      <div className="p-5">
        <p className="font-mono text-[13px] font-bold text-green">
          {formatEventDate(event.starts_at)} · {formatEventTime(event.starts_at)}
        </p>
        <h3 className="mt-2 text-[21px] font-bold leading-snug">{event.title}</h3>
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
      </div>
    </article>
  );
}

function ResourceLink({
  title,
  source,
  description,
  url,
  cost,
}: {
  title: string;
  source: string;
  description: string;
  url: string;
  cost: string;
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="block rounded-[10px] border border-line bg-card px-4 py-3 hover:bg-green-soft"
    >
      <span className="flex items-center justify-between gap-3">
        <span className="text-[15px] font-bold">{title}</span>
        <span className="shrink-0 rounded-full bg-paper px-2.5 py-0.5 font-mono text-[11px] font-bold text-muted">
          {cost}
        </span>
      </span>
      <span className="mt-1 block text-[13px] font-semibold text-green">
        {source}
      </span>
      <span className="mt-1 block text-[14px] leading-relaxed text-muted">
        {description}
      </span>
    </a>
  );
}

function ResourcesPanel() {
  return (
    <div>
      <h3 className="font-display text-[22px]">Learn Notion, from zero to hero</h3>
      <p className="mt-2 max-w-[640px] text-[15px] leading-relaxed text-muted">
        Follow the four levels in order, or jump to the one that matches where
        you are now. Every course here is free.
      </p>
      <div className="mt-5 space-y-4">
        {LEARNING_PATH.map((level) => (
          <section
            key={level.level}
            className="rounded-[14px] border border-line bg-card p-5"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[14px] font-bold text-white">
                {level.level}
              </span>
              <div>
                <h4 className="text-[17px] font-bold leading-tight">{level.name}</h4>
                <p className="text-[13px] text-muted">{level.tagline}</p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {level.resources.map((r) => (
                <ResourceLink key={r.title} {...r} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <h3 className="mt-8 font-display text-[22px]">Free templates</h3>
      <p className="mt-2 max-w-[640px] text-[15px] leading-relaxed text-muted">
        Do not start from a blank page. Pick a template for your kind of work,
        duplicate it, and make it yours.
      </p>
      <div className="mt-5 space-y-6">
        {TEMPLATE_GROUPS.map((group) => (
          <section key={group.audience}>
            <h4 className="text-[16px] font-bold">
              For {group.audience.toLowerCase()}
            </h4>
            <p className="mt-1 text-[14px] text-muted">{group.blurb}</p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {group.templates.map((t) => (
                <ResourceLink key={t.title} {...t} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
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

        {active === "Resources" && <ResourcesPanel />}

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
