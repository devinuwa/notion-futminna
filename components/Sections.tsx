import Image from "next/image";
import Link from "next/link";
import type { QuizWinnerRow } from "@/lib/types";
import { formatDay } from "@/lib/format";
import { photoUrl, siteAsset } from "@/lib/supabase/public";
import { Reveal } from "@/components/Motion";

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
    <Reveal className="mb-6">
      <p className="text-[13px] font-semibold uppercase tracking-[1.5px] text-green">
        {kicker}
      </p>
      <h2 className="mt-2 max-w-[720px] font-display text-[clamp(30px,4.6vw,44px)] leading-[1.05]">
        {title}
      </h2>
      {children}
    </Reveal>
  );
}

const card =
  "premium-card rounded-[18px] border border-line bg-card";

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
      p: "Quiz nights like THE NOTION SHOWDOWN. Fast rounds, live scores, champions crowned.",
    },
    {
      n: "04",
      t: "Connect",
      p: "A community of students across departments, plus a weekly spotlight celebrating members who shine.",
    },
  ];
  return (
    <section aria-labelledby="what-h" className="py-12 sm:py-20">
      <SectionHead kicker="What we do" title="One community, four ways to grow" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((i, idx) => (
          <Reveal key={i.n} delay={idx * 0.07} hover className={`h-full ${idx===0?"sm:col-span-2 lg:col-span-2":""}`}>
            <div className={`${card} h-full p-6 sm:p-7 ${idx===0?"!bg-ink text-white":""}`}>
            <p className={`font-display text-[15px] ${idx===0?"text-green-tint":"text-green"}`}>{i.n}</p>
            <h3 className={`mt-3 font-display ${idx===0?"text-[32px]":"text-[22px]"}`}>{i.t}</h3>
              <p className={`mt-2 max-w-[440px] text-[15px] leading-relaxed ${idx===0?"text-[#CFCFC8]":"text-muted"}`}>{i.p}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function WhoWeAre() {
  const rows = [
    {
      n: "01",
      t: "Workshops and Learning Labs",
      p: "Hands-on sessions at Window on America, Main Library, that take you from your first Notion page to a full Student OS for your courses, assignments, notes and deadlines.",
    },
    {
      n: "02",
      t: "Build Sessions and Mini Buildathons",
      p: "We learn by building. Teams design and ship real Notion workspaces in one sitting, and the best builds get recognised.",
    },
    {
      n: "03",
      t: "Quizzes and Competitions",
      p: "Fast quiz nights like THE NOTION SHOWDOWN, with live scores, champions crowned, and a spotlight each week for members who shine.",
    },
    {
      n: "04",
      t: "Templates, Tools and Community",
      p: "Six free student templates, a CGPA calculator and a flyer generator, plus a WhatsApp community where students across departments help each other every day.",
    },
  ];
  return (
    <section id="about" aria-labelledby="about-h" className="py-12 sm:py-20">
      <SectionHead kicker="Who we are and what we do" title="Learn Notion by building real workspaces.">
        <p className="mt-2 max-w-[760px] text-[16px] leading-relaxed text-muted">
          Notion @ FUTMINNA is the student community for Notion at the Federal
          University of Technology, Minna. We are students helping students
          organise school life and build real things with Notion. The community
          is open to every student, in every department and at every level, not
          only technical courses.
        </p>
      </SectionHead>
      <div>
        {rows.map((r, idx) => (
          <Reveal
            key={r.n}
            delay={idx * 0.05}
            className="flex gap-5 rounded-[14px] border-t border-line px-3 py-6 transition-colors last:border-b-2 hover:bg-white sm:px-5"
          >
            <p className="min-w-[44px] font-display text-[20px] text-green">{r.n}</p>
            <div>
              <h3 className="text-[19px] font-bold">{r.t}</h3>
              <p className="mt-1 max-w-[720px] text-[15px] leading-relaxed text-muted">
                {r.p}
              </p>
            </div>
          </Reveal>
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
  { src: "h7.jpg", alt: "A participant receiving a gift pack at The Build Session", cap: "GIFTS AND GOODIES" },
  { src: "h8.jpg", alt: "The full Notion @ FUTMINNA group photo at The Build Session", cap: "THE WHOLE FAMILY" },
];

export function Highlights() {
  const track = [...HIGHLIGHTS, ...HIGHLIGHTS];
  return (
    <section id="highlights" aria-labelledby="highlights-h" className="py-12 sm:py-20">
      <SectionHead kicker="Highlights" title="The Build Session, in pictures">
        <p className="mt-2 max-w-[620px] text-[16px] leading-relaxed text-muted">
          Moments from our first physical event on 18 November 2026, at
          Window on America, FUTMinna Main Library. The reel slides on its own; hover to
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
      <Reveal className="marquee overflow-hidden rounded-[14px] border border-line bg-card">
        <div className="marquee-track gap-4 p-4">
          {track.map((h, i) => (
            <figure
              key={i}
              className="w-[400px] max-w-[78vw] shrink-0 overflow-hidden rounded-[10px] border border-line bg-[#E9E7DF]"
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
      </Reveal>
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
    <section id="wins" aria-labelledby="wins-h" className="py-12 sm:py-20">
      <SectionHead kicker="Wins and Spotlight" title="Community spotlight" />
      <Reveal hover className={`${card} flex flex-wrap items-center gap-6 p-6`}>
        {photo ? (
          <Image
            src={photo}
            alt={`Portrait of ${winner.name}`}
            width={168}
            height={168}
            className="h-[168px] w-[168px] rounded-full border border-line object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-[120px] w-[120px] items-center justify-center rounded-full border border-line bg-gold font-display text-[34px]"
          >
            {initials}
          </div>
        )}
        <div className="min-w-[240px] flex-1">
          <h3 className="font-display text-[24px]">{winner.name}, Notion Champion</h3>
          <p className="mt-2 max-w-[560px] leading-relaxed text-muted">
            <b className="text-ink">
              1st Place · {winner.quiz_title} · {winner.points} points
            </b>{" "}
            · {formatDay(winner.date)}. Our latest champion, and this
            week&apos;s community spotlight.
          </p>
        </div>
      </Reveal>
    </section>
  );
}

const NOTION_PAGE =
  "https://app.notion.com/p/Notion-FUTMINNA-3c5dc70751b580f0a9a1dd5b664cbb6c";

const TOOLS = [
  { t: "Student OS Dashboard", p: "Your whole semester in one place: courses, timetable and weekly review.", href: NOTION_PAGE },
  { t: "Assignment Tracker", p: "Every assignment, course, due date and status. Never miss a deadline again.", href: NOTION_PAGE },
  { t: "Class Notes", p: "A clean structure for lecture notes: key points, examples and questions to ask.", href: NOTION_PAGE },
  { t: "Exam Revision Planner", p: "Plan revision topic by topic and track your confidence before exams.", href: NOTION_PAGE },
  { t: "Project Planner", p: "Tasks, owners and deadlines for team projects and builds.", href: NOTION_PAGE },
  { t: "Habit Tracker", p: "Build study habits that stick, one ticked day at a time.", href: NOTION_PAGE },
  { t: "CGPA Calculator", p: "Our own calculator on the FUTMINNA 5.0 scale. Add your courses, units and grades and see your GPA and CGPA at once.", href: "https://student-os-flyer.vercel.app/cgpa.html", go: "Open the calculator →" },
  { t: "Attendee Flyer Generator", p: "Going to an event? Make your personalised “I will be attending” flyer in seconds.", href: "https://student-os-flyer.vercel.app/", go: "Make your flyer →" },
  { t: "Notion Academy", p: "Free lessons from the Notion team, plus tutorials on our Resources page.", href: "https://academy.notion.com", go: "Start learning →" },
];

const CAMPUS_COLLECTION =
  "https://www.notion.com/templates/collections/campus-leader-templates-for-life-outside-the-classroom";

const CAMPUS_TOOLS = [
  { t: "Apartment Move-In Tracker", p: "From the Notion Campus Leaders collection: plan your move into a hostel or apartment without losing track of anything.", href: CAMPUS_COLLECTION, go: "Open the collection →" },
  { t: "Job Application Tracker", p: "From the Notion Campus Leaders collection: track internships and job applications in one place.", href: CAMPUS_COLLECTION, go: "Open the collection →" },
  { t: "Journal", p: "From the Notion Campus Leaders collection: a calm place to capture your thoughts each day.", href: CAMPUS_COLLECTION, go: "Open the collection →" },
  { t: "Student Club Event Calendar", p: "From the Notion Campus Leaders collection: plan club events and keep every member in the loop.", href: CAMPUS_COLLECTION, go: "Open the collection →" },
  { t: "Goals Template", p: "From the Notion Campus Leaders collection: set personal and academic goals, then smash them.", href: CAMPUS_COLLECTION, go: "Open the collection →" },
];

export function Tools() {
  return (
    <section id="tools" aria-labelledby="tools-h" className="py-12 sm:py-20">
      <SectionHead kicker="Templates and Tools" title="Free, and made for FUTMinna students">
        <p className="mt-2 max-w-[620px] text-[16px] leading-relaxed text-muted">
          Open any template on our Notion page and duplicate it into your own
          workspace. We also added picks from the Notion Campus Leaders
          collection for life outside the classroom.
        </p>
      </SectionHead>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[...TOOLS, ...CAMPUS_TOOLS].map((t, idx) => (
          <Reveal key={t.t} delay={(idx % 3) * 0.07} hover className="h-full">
            <a
            href={t.href}
            target="_blank"
            rel="noopener"
            className={`${card} group block h-full p-6`}
          >
            <div className="flex items-start justify-between gap-3"><h3 className="text-[18px] font-bold">{t.t}</h3><span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-green transition-colors group-hover:bg-green group-hover:text-white">↗</span></div>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{t.p}</p>
            <span className="mt-3 inline-block text-[14px] font-bold text-green">
                {t.go || "Get the template →"}
              </span>
            </a>
          </Reveal>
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
    <section id="team" aria-labelledby="team-h" className="py-12 sm:py-20">
      <SectionHead kicker="Core Team" title="Meet the team" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {TEAM.map((m, idx) => (
          <Reveal key={m.name} delay={(idx % 3) * 0.07} hover className="h-full">
            <div className={`${card} h-full p-4 text-left`}>
            <Image
              src={siteAsset(`team/${m.img}`)}
              alt={`Portrait of ${m.name}`}
              width={400}
              height={500}
              className="mb-4 aspect-[4/5] w-full rounded-[12px] border border-line object-cover grayscale transition duration-300 hover:grayscale-0"
            />
            <h3 className="text-[16px] font-bold leading-snug">{m.name}</h3>
              <p className="mt-1 font-mono text-[12px] font-bold text-green">{m.role}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function JoinSteps() {
  return (
    <section id="join" aria-labelledby="join-h" className="py-12 sm:py-20">
      <SectionHead kicker="Membership" title="Free for every student at FUTMinna">
        <p className="mt-2 max-w-[620px] text-[16px] leading-relaxed text-muted">
          Open to every department and every level, not only technical
          courses. Join in three steps:
        </p>
      </SectionHead>
      <div className="grid gap-4 md:grid-cols-3">
        <Reveal delay={0} hover className={`${card} p-6`}>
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
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-green px-5 py-2 font-bold text-white hover:bg-green-deep"
          >
            Register now
          </Link>
        </Reveal>
        <Reveal delay={0.07} hover className={`${card} p-6`}>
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
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-line bg-card px-5 py-2 font-bold hover:border-ink/40"
          >
            Join WhatsApp group
          </a>
        </Reveal>
        <Reveal delay={0.14} hover className={`${card} p-6`}>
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
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-line bg-card px-5 py-2 font-bold hover:border-ink/40"
          >
            See events
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function CollabBand() {
  return (
    <section aria-labelledby="collab-h" className="py-12 sm:py-20">
      <Reveal className="premium-photo rounded-[24px] bg-ink p-8 text-white sm:p-12">
        <p className="text-[13px] font-semibold uppercase tracking-[1.5px] text-green-tint">
          WORK WITH US
        </p>
        <h2 className="mt-2 font-display text-[clamp(27px,4.4vw,38px)] leading-tight">
          Request an event or collaboration
        </h2>
        <p className="mt-2 max-w-[640px] leading-relaxed text-[#CFCFC8]">
          Want us to speak at your event, run a workshop for your class or
          department, or partner with your community? Send a request, or write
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
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-green px-5 py-2 font-bold text-white hover:bg-green-deep"
          >
            Request an event / collaboration
          </a>
          <a
            href={NOTION_PAGE}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-white px-5 py-2 font-bold text-ink"
          >
            Visit our Notion page
          </a>
        </div>
      </Reveal>
    </section>
  );
}
