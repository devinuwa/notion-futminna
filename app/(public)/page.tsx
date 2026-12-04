import Link from "next/link";
import MemberCount from "@/components/MemberCount";
import CountUp from "@/components/CountUp";
import DashboardDemo from "@/components/DashboardDemo";
import GalleryTabs from "@/components/GalleryTabs";
import {
  CollabBand,
  Highlights,
  JoinSteps,
  Pillars,
  Spotlight,
  Team,
  Tools,
  WhoWeAre,
} from "@/components/Sections";
import {
  getAnnouncements,
  getEvents,
  getMemberCount,
  getWinners,
  splitEvents,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [memberCount, events, announcements, winners] = await Promise.all([
    getMemberCount(),
    getEvents(),
    getAnnouncements(),
    getWinners(),
  ]);
  const { upcoming, past } = splitEvents(events);
  const latestWinner = winners[0] ?? null;
  const eventCount = events.length;

  return (
    <>
      {/* HERO */}
      <div className="pb-4 pt-12 sm:pt-16">
        <span className="inline-block rounded-full border-2 border-ink bg-green-soft px-4 py-1 font-mono text-[12px] font-bold tracking-wide">
          FEDERAL UNIVERSITY OF TECHNOLOGY, MINNA
        </span>
        <h1 className="mt-5 font-display text-[clamp(38px,6.4vw,64px)] leading-[1.04]">
          Where FUTMinna students <span className="hl">learn, build</span> &amp;
          connect.
        </h1>
        <p className="mt-3 font-mono text-[clamp(16px,2.6vw,21px)] font-bold text-green">
          LEARN. BUILD. CONNECT.
        </p>
        <p className="mt-3 max-w-[640px] text-[18px] leading-relaxed text-[#2B2B28]">
          Notion @ FUTMINNA is the student community helping you organise your
          studies, build real projects and meet people who get things done —
          with Notion at the centre. Open to every student, in every
          department.
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <Link
            href="/join"
            className="inline-block rounded-[10px] border-2 border-ink bg-green px-5 py-3 font-bold text-white shadow-card-sm transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Join the Community — it&apos;s free
          </Link>
          <Link
            href="/#events"
            className="inline-block rounded-[10px] border-2 border-ink bg-card px-5 py-3 font-bold shadow-card-sm transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            See upcoming events
          </Link>
        </div>
        <dl className="mt-9 flex flex-wrap gap-3">
          <div className="rounded-[12px] border-2 border-ink bg-card px-5 py-3 shadow-card-sm">
            <dd className="font-display text-[22px] leading-none">
              <MemberCount initial={memberCount} />
            </dd>
            <dt className="mt-1 text-[13px] font-semibold text-muted">
              registered members
            </dt>
          </div>
          <div className="rounded-[12px] border-2 border-ink bg-card px-5 py-3 shadow-card-sm">
            <dd className="font-display text-[22px] leading-none">
              <CountUp value={eventCount} />
            </dd>
            <dt className="mt-1 text-[13px] font-semibold text-muted">
              events hosted &amp; counting
            </dt>
          </div>
          <div className="rounded-[12px] border-2 border-ink bg-card px-5 py-3 shadow-card-sm">
            <dd className="font-display text-[22px] leading-none">
              <CountUp value={6} />
            </dd>
            <dt className="mt-1 text-[13px] font-semibold text-muted">
              free student templates
            </dt>
          </div>
          <div className="rounded-[12px] border-2 border-ink bg-card px-5 py-3 shadow-card-sm">
            <dd className="font-display text-[22px] leading-none">
              <CountUp value={100} suffix="%" />
            </dd>
            <dt className="mt-1 text-[13px] font-semibold text-muted">
              free, for every student
            </dt>
          </div>
        </dl>
      </div>

      {/* DASHBOARD DEMO */}
      <section id="demo" aria-labelledby="demo-h" className="py-11">
        <div className="mb-7 text-center">
          <p className="font-mono text-[13px] font-bold uppercase tracking-[1.5px] text-green">
            See it in action
          </p>
          <h2
            id="demo-h"
            className="mx-auto mt-2 max-w-[560px] font-display text-[clamp(27px,4.4vw,38px)] leading-tight"
          >
            A Student OS dashboard, working for you
          </h2>
          <p className="mx-auto mt-3 max-w-[520px] text-[15px] leading-relaxed text-muted">
            This is what members build at our workshops: one Notion dashboard
            for classes, assignments and notes, with the repetitive parts on
            autopilot.
          </p>
        </div>
        <DashboardDemo />
      </section>

      {/* TABBED GALLERY */}
      <section id="events" aria-labelledby="gallery-h" className="py-11">
        <div className="mb-6">
          <p className="font-mono text-[13px] font-bold uppercase tracking-[1.5px] text-green">
            Events &amp; Announcements
          </p>
          <h2
            id="gallery-h"
            className="mt-2 font-display text-[clamp(27px,4.4vw,38px)] leading-tight"
          >
            What&apos;s on
          </h2>
          <p className="mt-2 max-w-[620px] text-[16px] leading-relaxed text-muted">
            Events, announcements and quiz winners — straight from the
            community, updated by the core team.
          </p>
        </div>
        <div id="announcements">
          <GalleryTabs
            upcoming={upcoming}
            past={past}
            announcements={announcements}
            winners={winners}
          />
        </div>
      </section>

      <Pillars />
      <WhoWeAre />
      <Highlights />
      <Spotlight winner={latestWinner} />
      <Tools />
      <Team />
      <JoinSteps />
      <CollabBand />
    </>
  );
}
