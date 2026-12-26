import Link from "next/link";
import Image from "next/image";
import { siteAsset } from "@/lib/supabase/public";
import MemberCount from "@/components/MemberCount";
import CountUp from "@/components/CountUp";
import DashboardDemo from "@/components/DashboardDemo";
import Bookshelf from "@/components/Bookshelf";
import GalleryTabs from "@/components/GalleryTabs";
import { HeroItem, Reveal } from "@/components/Motion";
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
      <div className="grid items-center gap-10 pb-6 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-14">
        <div>
        <HeroItem index={0}>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[12px] font-semibold uppercase tracking-[1.5px] text-muted">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-green" />
            Student community · FUTMinna
          </p>
        </HeroItem>
        <HeroItem index={1}>
          <h1 className="mt-6 font-display text-[clamp(42px,6.8vw,72px)] leading-[0.98]">
            Where FUTMinna students learn, <span className="text-green">build</span> and connect.
          </h1>
        </HeroItem>
        <HeroItem index={2}>
          <p className="mt-5 max-w-[560px] text-[18px] leading-relaxed text-[#2B2B28]">
          We run workshops, build sessions and quiz nights for FUTMinna
          students, and share free templates that help you organise your
            courses, assignments and deadlines.
          </p>
        </HeroItem>
        <HeroItem index={3} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/join" className="inline-flex min-h-[52px] items-center justify-center rounded-[12px] bg-green px-7 py-3 text-center font-semibold text-white transition-colors hover:bg-green-deep sm:min-w-[208px]">Join the community</Link>
          <Link href="/#events" className="inline-flex min-h-[52px] items-center justify-center rounded-[12px] border border-line bg-card px-7 py-3 text-center font-semibold transition-colors hover:border-ink/40 sm:min-w-[208px]">See upcoming events</Link>
        </HeroItem>
        <HeroItem index={4}>
          <p className="mt-4 text-[13px] font-medium text-muted">Free to join · Every department, every level</p>
        </HeroItem>
        </div>
        <HeroItem index={2} className="relative">
          <figure className="premium-photo overflow-hidden rounded-[24px] border border-line bg-white p-2">
            <Image src={siteAsset("highlights/h8.jpg")} alt="The full Notion @ FUTMINNA group photo at The Build Session" width={800} height={600} priority className="aspect-[4/3] w-full rounded-[18px] object-cover" />
            <figcaption className="flex items-center justify-between gap-3 px-3 py-3 sm:pl-[200px]">
              <span className="text-[13px] font-bold">The Build Session</span>
              <span className="font-mono text-[12px] font-bold text-green">WINDOW ON AMERICA</span>
            </figcaption>
          </figure>
          <div className="premium-card absolute -bottom-5 left-4 rounded-[16px] border border-line bg-white px-5 py-4 sm:-left-5">
            <p className="font-display text-[26px] leading-none"><MemberCount initial={memberCount} /></p>
            <p className="mt-1 text-[12px] font-semibold uppercase tracking-[1px] text-muted">Registered members</p>
          </div>
          <div className="premium-card absolute -top-4 right-4 hidden rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold sm:block">6 free templates</div>
        </HeroItem>
      </div>
      <HeroItem index={5}>
        <dl className="premium-card mt-12 grid grid-cols-3 divide-x divide-line rounded-[18px] border border-line bg-white px-2 py-6 sm:px-8">
          <div className="px-3 text-center sm:text-left"><dd className="font-display text-[28px] leading-none sm:text-[34px]"><MemberCount initial={memberCount} /></dd><dt className="mt-2 text-[12px] font-semibold uppercase tracking-[1px] text-muted">Registered members</dt></div>
          <div className="px-3 text-center sm:text-left"><dd className="font-display text-[28px] leading-none sm:text-[34px]"><CountUp value={eventCount} /></dd><dt className="mt-2 text-[12px] font-semibold uppercase tracking-[1px] text-muted">Events hosted</dt></div>
          <div className="px-3 text-center sm:text-left"><dd className="font-display text-[28px] leading-none sm:text-[34px]"><CountUp value={6} /></dd><dt className="mt-2 text-[12px] font-semibold uppercase tracking-[1px] text-muted">Free student templates</dt></div>
        </dl>
      </HeroItem>

      {/* DASHBOARD DEMO */}
      <section id="demo" aria-labelledby="demo-h" className="py-12 sm:py-20">
        <Reveal className="mb-7 text-center">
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
        </Reveal>
        <Reveal delay={0.1}>
          <DashboardDemo />
        </Reveal>
      </section>

      <Bookshelf />

      {/* TABBED GALLERY */}
      <section id="events" aria-labelledby="gallery-h" className="py-12 sm:py-20">
        <Reveal className="mb-6">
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
        </Reveal>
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
