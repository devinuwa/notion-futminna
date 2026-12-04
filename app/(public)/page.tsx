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
        <p className="text-[12px] font-semibold uppercase tracking-[1.5px] text-muted">
          Federal University of Technology, Minna
        </p>
        <h1 className="mt-5 font-display text-[clamp(38px,6.4vw,64px)] leading-[1.04]">
          Where FUTMinna students learn, build and connect.
        </h1>
        <p className="mt-3 max-w-[640px] text-[18px] leading-relaxed text-[#2B2B28]">
          We run workshops, build sessions and quiz nights for FUTMinna
          students, and share free templates that help you organise your
          courses, assignments and deadlines.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/join"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[10px] bg-green px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-green-deep sm:min-w-[208px]"
          >
            Join the community
          </Link>
          <Link
            href="/#events"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[10px] border border-line bg-card px-6 py-3 text-center font-semibold transition-colors hover:border-ink/40 sm:min-w-[208px]"
          >
            See upcoming events
          </Link>
        </div>
        <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6 border-t border-line pt-6">
          <div>
            <dd className="font-display text-[28px] leading-none">
              <MemberCount initial={memberCount} />
            </dd>
            <dt className="mt-1.5 text-[13px] text-muted">
              registered members
            </dt>
          </div>
          <div>
            <dd className="font-display text-[28px] leading-none">
              <CountUp value={eventCount} />
            </dd>
            <dt className="mt-1.5 text-[13px] text-muted">
              events hosted
            </dt>
          </div>
          <div>
            <dd className="font-display text-[28px] leading-none">
              <CountUp value={6} />
            </dd>
            <dt className="mt-1.5 text-[13px] text-muted">
              free student templates
            </dt>
          </div>
        </dl>
      </div>

      {/* DASHBOARD DEMO */}
      <section id="demo" aria-labelledby="demo-h" className="py-10 sm:py-16">
        <div className="mb-7 text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[1.5px] text-green">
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
      <section id="events" aria-labelledby="gallery-h" className="py-10 sm:py-16">
        <div className="mb-6">
          <p className="text-[13px] font-semibold uppercase tracking-[1.5px] text-green">
            Events and Announcements
          </p>
          <h2
            id="gallery-h"
            className="mt-2 font-display text-[clamp(27px,4.4vw,38px)] leading-tight"
          >
            What&apos;s on
          </h2>
          <p className="mt-2 max-w-[620px] text-[16px] leading-relaxed text-muted">
            Events, announcements and quiz winners, updated by the core
            team.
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
