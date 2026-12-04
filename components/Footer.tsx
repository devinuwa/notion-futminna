import Link from "next/link";
import Image from "next/image";
import { siteAsset } from "@/lib/supabase/public";

export default function Footer() {
  return (
    <footer className="mt-16 bg-ink pt-10 text-white">
      <div className="mx-auto max-w-[1080px] px-5">
        <Image
          src={siteAsset("lockup-white.png")}
          alt="Notion @ FUTMINNA"
          width={238}
          height={45}
          className="mb-4 h-9 w-auto"
        />
        <div className="flex flex-wrap justify-between gap-10">
          <div className="flex flex-col gap-2 text-[15px]">
            <a
              className="font-semibold text-green-tint hover:underline"
              href="https://chat.whatsapp.com/GyQ2Y5RPpAlGL1fM9l625i"
              target="_blank"
              rel="noopener"
            >
              WhatsApp Community
            </a>
            <a
              className="font-semibold text-green-tint hover:underline"
              href="https://www.linkedin.com/company/notion-futminna"
              target="_blank"
              rel="noopener"
            >
              LinkedIn — Notion @ FUTMINNA
            </a>
            <a
              className="font-semibold text-green-tint hover:underline"
              href="https://app.notion.com/p/Notion-FUTMINNA-3c5dc70751b580f0a9a1dd5b664cbb6c"
              target="_blank"
              rel="noopener"
            >
              Our Notion Page
            </a>
          </div>
          <div className="flex flex-col gap-2 text-[15px]">
            <Link className="font-semibold text-green-tint hover:underline" href="/#events">
              Events
            </Link>
            <Link className="font-semibold text-green-tint hover:underline" href="/#tools">
              Templates &amp; Tools
            </Link>
            <Link className="font-semibold text-green-tint hover:underline" href="/join">
              Become a Member
            </Link>
          </div>
          <div className="flex flex-col gap-2 text-[15px]">
            <span>Contact</span>
            <a
              className="font-semibold text-green-tint hover:underline"
              href="mailto:notionfutminna@gmail.com"
            >
              notionfutminna@gmail.com
            </a>
            <span>Window on America, FUTMinna Main Library</span>
          </div>
        </div>
        <p className="mt-7 text-[13px] leading-relaxed text-fineprint">
          Notion @ FUTMINNA — a student community at the Federal University of
          Technology, Minna. Learn. Build. Connect.
          <br />
          Made by the Notion @ FUTMINNA community.
        </p>
      </div>
      {/* Giant fading wordmark — requested directly by the owner. */}
      <div className="mt-9 select-none overflow-hidden px-2 pb-4 text-center" aria-hidden="true">
        <span className="giant-wordmark block whitespace-nowrap font-display text-[min(9.3vw,168px)] leading-[0.85] tracking-[-1px]">
          Notion @ FUTMINNA
        </span>
      </div>
    </footer>
  );
}
