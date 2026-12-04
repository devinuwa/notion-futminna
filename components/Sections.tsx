import Image from "next/image";
import Link from "next/link";
import type { QuizWinnerRow } from "@/lib/types";
import { formatDay } from "@/lib/format";
import { photoUrl, siteAsset } from "@/lib/supabase/public";

export function SectionHead({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      <p className="font-mono text-[13px] font-bold uppercase tracking-[1.5px] text-green">
        {kicker}
      </p>
      <h2 className="mt-2 font-display text-[clamp(27px,4.4vw,38px)] leading-tight">
        {title}
      </h2>
      {children}
    </div>
  );
}

const card =
  "rounded-[14px] border-2 border-ink bg-card shadow-card transition-transform duration-150 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-card-lg";

export function Pillars() {
  const items = [
    {
      n: "01",
      t: "Learn",
      p: "Workshops and study sessions that take you from your first Notion page to a full student workspace.",
    },
    {
      n: "02",
      t: "Build",
      p: "Build sessions and mini buildathons where teams design and ship real Notion workspaces in one sitting.",
    },
    {
      n: "03",
      t: "Compete",
      p: "Quiz nights like THE NOTION SHOWDOWN — fast rounds, live scores, champions crowned.",
    },
    {
      n: "04",
      t: "Connect",
      p: "A community of students across departments, plus a weekly spotlight celebrating members who shine.",
    },
  ];
  return (
    <section aria-labelledby="what-h" className="py-11">
      <SectionHead kicker="What we do" title="One community, four ways to grow" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((i) => (
          <div key={i.n} className={`${card} p-5`}>
            <p className="font-mono text-[14px] font-bold text-green">{i.n}</p>
            <h3 className="mt-2 font-display text-[20px]">{i.t}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{i.p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function WhoWeAre() {
  const rows = [
    {
      n: "01",
      t: "Workshops & Learning Labs",
      p: "Hands-on sessions at Window on America, Main Library, that take you from your first Notion page to a full Student OS for your courses, assignments, notes and deadlines.",
    },
    {
      n: "02",
      t: "Build Sessions & Mini Buildathons",
      p: "We learn by building. Teams design and ship real Notion workspaces in one sitting, and the best builds get recognised.",
    },
    {
      n: "03",
      t: "Quizzes & Competitions",
      p: "Fast quiz nights like THE NOTION SHOWDOWN, with live scores, champions crowned, and a spotlight each week for members who shine.",
    },
    {
      n: "04",
      t: "Templates, Tools & Community",
      p: "Six free student templates, a CGPA calculator and a flyer generator, plus a WhatsApp community where students across departments help each other every day.",
    },
  ];
  return (
    <section id="about" aria-labelledby="about-h" className="py-11">
      <SectionHead kicker="Who we are & what we do" title="Learn Notion by building real workspaces.">
        <p className="mt-2 max-w-[760px] text-[16px] leading-relaxed text-muted">
          Notion @ FUTMINNA is the student community for Notion at the Federal
          University of Technology, Minna. We are students helping students
          organise school life and build real things with Notion. The community
          is open to every student, in every department and at every level, not
          only technical courses.
        </p>
      </SectionHead>
      <div>
        {rows.map((r) => (
          <div
            key={r.n}
            className="flex gap-5 border-t-2 border-ink py-6 last:border-b-2"
          >
            <p className="min-w-[44px] font-display text-[20px] text-green">{r.n}</p>
            <div>
              <h3 className="text-[19px] font-bold">{r.t}</h3>
              <p className="mt-1 max-w-[720px] text-[15px] leading-relaxed text-muted">
                {r.p}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const HIGHLIGHTS = [
  { src: "h1.jpg", alt: "Student building with Notion on a laptop at The Build Session", cap: "BUILDING LIVE" },
  { src: "h2.jpg", alt: "Build Session team posing with their certificates", cap: "TEAM PHOTO" },
  { src: "h3.jpg", alt: "Mini Buildathon winners with their certificates", cap: "BUILDATHON WINNERS" },
  { src: "h4.jpg", alt: "Award presentation at The Build Session", cap: "AWARDS" },
  { src: "h5.jpg", alt: "Certificate presentation at Window on America, Minna", cap: "CERTIFICATES" },
  { src: "h6.jpg", alt: "A winner receiving her prize at The Build Session", cap: "PRIZE PRESENTATION" },
  { src: "h7.jpg", alt: "A participant receiving a gift pack at The Build Session", cap: "GIFTS & GOODIES" },
  { src: "h8.jpg", alt: "The full Notion @ FUTMINNA group photo at The Build Session", cap: "THE WHOLE FAMILY" },
];

export function Highlights() {
  const track = [...HIGHLIGHTS, ...HIGHLIGHTS];
  return (
    <section id="highlights" aria-labelledby="highlights-h" className="py-11">
      <SectionHead kicker="Highlights" title="The Build Session, in pictures">
        <p className="mt-2 max-w-[620px] text-[16px] leading-relaxed text-muted">
          Moments from our first physical event — 18 November 2026, Window on
          America, FUTMinna Main Library. The reel slides on its own; hover to
          pause.{" "}
          <a
            href="https://photos.app.goo.gl/LQDAZdYgniHKtYbY8"
            target="_blank"
            rel="noopener"
            className="font-bold text-green hover:underline"
          >
            Open the full album →
          </a>
        </p>
      </SectionHead>
      <div className="marquee overflow-hidden rounded-[14px] border-2 border-ink bg-card shadow-card">
        <div className="marquee-track gap-4 p-4">
          {track.map((h, i) => (
            <figure
              key={i}
              className="w-[400px] max-w-[78vw] shrink-0 overflow-hidden rounded-[10px] border-2 border-ink bg-[#E9E7DF]"
              aria-hidden={i >= HIGHLIGHTS.length}
            >
              <Image
                src={siteAsset(`highlights/${h.src}`)}
                alt={h.alt}
                width={800}
                height={580}
                className="h-[215px] w-full object-cover sm:h-[290px]"
              />
              <figcaption className="px-3 py-2 font-mono text-[12px] font-bold text-green">
                {h.cap}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Spotlight({ winner }: { winner: QuizWinnerRow | null }) {
  if (!winner) return null;
  const photo = photoUrl(winner.photo);
  const initials = winner.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
  return (
    <section id="wins" aria-labelledby="wins-h" className="py-11">
      <SectionHead kicker="Wins & Spotlight" title="Community spotlight" />
      <div className={`${card} flex flex-wrap items-center gap-6 p-6`}>
        {photo ? (
          <Image
            src={photo}
            alt={`Portrait of ${winner.name}`}
            width={168}
            height={168}
            className="h-[168px] w-[168px] rounded-full border-2 border-ink object-cover shadow-card-sm"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-[120px] w-[120px] items-center justify-center rounded-full border-2 border-ink bg-gold font-display text-[34px] shadow-card-sm"
          >
            {initials}
          </div>
        )}
        <div className="min-w-[240px] flex-1">
          <h3 className="font-display text-[24px]">{winner.name} — Notion Champion</h3>
          <p className="mt-2 max-w-[560px] leading-relaxed text-muted">
            <b className="text-ink">
              1st Place · {winner.quiz_title} · {winner.points} points
            </b>{" "}
            · {formatDay(winner.date)}. Our latest champion, and this
            week&apos;s community spotlight.
          </p>
        </div>
      </div>
    </section>
  );
}

const NOTION_PAGE =
  "https://app.notion.com/p/Notion-FUTMINNA-3c5dc70751b580f0a9a1dd5b664cbb6c";

const TOOLS = [
  { t: "Student OS Dashboard", p: "Your whole semester in one place — courses, timetable and weekly review.", href: NOTION_PAGE },
  { t: "Assignment Tracker", p: "Every assignment, course, due date and status — never miss a deadline again.", href: NOTION_PAGE },
  { t: "Class Notes", p: "A clean structure for lecture notes: key points, examples and questions to ask.", href: NOTION_PAGE },
  { t: "Exam Revision Planner", p: "Plan revision topic by topic and track your confidence before exams.", href: NOTION_PAGE },
  { t: "Project Planner", p: "Tasks, owners and deadlines for team projects and builds.", href: NOTION_PAGE },
  { t: "Habit Tracker", p: "Build study habits that stick, one ticked day at a time.", href: NOTION_PAGE },
  { t: "CGPA Calculator", p: "Our own calculator on the FUTMINNA 5.0 scale — add courses, units and grades, see your GPA and CGPA instantly.", href: "https://student-os-flyer.vercel.app/cgpa.html", go: "Open the calculator →" },
  { t: "Attendee Flyer Generator", p: "Going to an event? Make your personalised “I will be attending” flyer in seconds.", href: "https://student-os-flyer.vercel.app/", go: "Make your flyer →" },
  { t: "Notion Academy", p: "Learn Notion the official way — free lessons from the Notion team, plus tutorials on our Resources page.", href: "https://academy.notion.com", go: "Start learning →" },
];

export function Tools() {
  return (
    <section id="tools" aria-labelledby="tools-h" className="py-11">
      <SectionHead kicker="Templates & Tools" title="Free, and made for FUTMinna students">
        <p className="mt-2 max-w-[620px] text-[16px] leading-relaxed text-muted">
          Open any template on our Notion page and duplicate it into your own
          workspace. The tools run right in your browser.
        </p>
      </SectionHead>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((t) => (
          <a
            key={t.t}
            href={t.href}
            target="_blank"
            rel="noopener"
            className={`${card} block p-5`}
          >
            <h3 className="text-[17px] font-bold">{t.t}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{t.p}</p>
            <span className="mt-3 inline-block text-[14px] font-bold text-green">
              {t.go || "Get the template →"}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

const TEAM = [
  { img: "ibrahim.jpg", name: "Ibrahim Danjuma", role: "CAMPUS LEAD" },
  { img: "peter.jpg", name: "Peter Onah Apeh", role: "CO-LEAD" },
  { img: "inuwa.jpg", name: "Muhammad Inuwa Muhammad", role: "TECHNICAL LEAD" },
  { img: "henry.jpg", name: "Henry Onyilo", role: "DESIGN LEAD" },
  { img: "habeeb.jpg", name: "Habeebullahi Raji", role: "PARTNERSHIP LEAD" },
  { img: "fatima.jpg", name: "Fatima Olajide", role: "COMMUNITY LEAD" },
];

export function Team() {
  return (
    <section id="team" aria-labelledby="team-h" className="py-11">
      <SectionHead kicker="Core Team" title="Meet the team" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {TEAM.map((m) => (
          <div key={m.name} className={`${card} p-4 text-center`}>
            <Image
              src={siteAsset(`team/${m.img}`)}
              alt={`Portrait of ${m.name}`}
              width={400}
              height={500}
              className="mb-3 aspect-[4/5] w-full rounded-[10px] border-2 border-ink object-cover"
            />
            <h3 className="text-[16px] font-bold leading-snug">{m.name}</h3>
            <p className="mt-1 font-mono text-[12px] font-bold text-green">{m.role}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function JoinSteps() {
  return (
    <section id="join" aria-labelledby="join-h" className="py-11">
      <SectionHead kicker="Membership" title="Free for every student at FUTMinna">
        <p className="mt-2 max-w-[620px] text-[16px] leading-relaxed text-muted">
          Not only technical courses — every department, every level. Join in
          three steps:
        </p>
      </SectionHead>
      <div className="grid gap-4 md:grid-cols-3">
        <div className={`${card} p-5`}>
          <p className="mb-3 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-ink font-display text-white">
            1
          </p>
          <h3 className="text-[17px] font-bold">Register as a member</h3>
          <p className="mb-4 mt-2 text-[15px] leading-relaxed text-muted">
            Fill the short registration form and get your permanent member ID
            and digital ID card.
          </p>
          <Link
            href="/join"
            className="inline-block rounded-[10px] border-2 border-ink bg-green px-5 py-2 font-bold text-white shadow-card-sm"
          >
            Register now
          </Link>
        </div>
        <div className={`${card} p-5`}>
          <p className="mb-3 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-ink font-display text-white">
            2
          </p>
          <h3 className="text-[17px] font-bold">Join the WhatsApp group</h3>
          <p className="mb-4 mt-2 text-[15px] leading-relaxed text-muted">
            Where announcements, study help and community gist live day to day.
          </p>
          <a
            href="https://chat.whatsapp.com/GyQ2Y5RPpAlGL1fM9l625i"
            target="_blank"
            rel="noopener"
            className="inline-block rounded-[10px] border-2 border-ink bg-card px-5 py-2 font-bold shadow-card-sm"
          >
            Join WhatsApp group
          </a>
        </div>
        <div className={`${card} p-5`}>
          <p className="mb-3 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-ink font-display text-white">
            3
          </p>
          <h3 className="text-[17px] font-bold">Come to an event</h3>
          <p className="mb-4 mt-2 text-[15px] leading-relaxed text-muted">
            Register for an event on this site and check in at the door with
            your ticket code.
          </p>
          <Link
            href="/#events"
            className="inline-block rounded-[10px] border-2 border-ink bg-card px-5 py-2 font-bold shadow-card-sm"
          >
            See events
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CollabBand() {
  return (
    <section aria-labelledby="collab-h" className="py-11">
      <div className="rounded-[16px] border-2 border-ink bg-ink p-8 text-white shadow-card">
        <p className="font-mono text-[13px] font-bold tracking-[1.5px] text-green-tint">
          WORK WITH US
        </p>
        <h2 className="mt-2 font-display text-[clamp(27px,4.4vw,38px)] leading-tight">
          Request an event or collaboration
        </h2>
        <p className="mt-2 max-w-[640px] leading-relaxed text-[#CFCFC8]">
          Want us to speak at your event, run a workshop for your class or
          department, or partner with your community? Send a request — or write
          to us at{" "}
          <a className="font-bold text-green-tint hover:underline" href="mailto:notionfutminna@gmail.com">
            notionfutminna@gmail.com
          </a>
          .
        </p>
        <div className="mt-5 flex flex-wrap gap-4">
          <a
            href="https://vaulted-leopard-039.notion.site/427dc70751b5805cac5edbd7d1a0293f"
            target="_blank"
            rel="noopener"
            className="inline-block rounded-[10px] border-2 border-ink bg-green px-5 py-2 font-bold text-white"
          >
            Request an event / collaboration
          </a>
          <a
            href={NOTION_PAGE}
            target="_blank"
            rel="noopener"
            className="inline-block rounded-[10px] border-2 border-ink bg-white px-5 py-2 font-bold text-ink"
          >
            Visit our Notion page
          </a>
        </div>
      </div>
    </section>
  );
}
