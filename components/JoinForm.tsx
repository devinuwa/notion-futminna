"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import IdCard, { type IdCardData } from "@/components/IdCard";
import { prepareProfilePhoto } from "@/lib/image-client";
import { photoUrl } from "@/lib/supabase/public";

const inputCls =
  "w-full rounded-[10px] border-2 border-ink bg-white px-4 py-3 text-[16px] placeholder:text-[#8A8A82]";
const labelCls = "mb-2 block text-[14px] font-bold";

interface JoinedMember extends IdCardData {
  email: string;
  profile_photo_path: string | null;
}

export default function JoinForm() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    department: "",
    level: "100",
    website: "", // honeypot
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [member, setMember] = useState<JoinedMember | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setPhotoFile(file);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      let photo_path = "";
      if (photoFile) {
        const blob = await prepareProfilePhoto(photoFile);
        const fd = new FormData();
        fd.append("photo", new File([blob], "profile.jpg", { type: "image/jpeg" }));
        const up = await fetch("/api/join/photo", { method: "POST", body: fd });
        const upData = await up.json().catch(() => ({}));
        if (!up.ok) throw new Error(upData.error || "Photo upload failed.");
        photo_path = upData.path;
      }
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, photo_path }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      if (data.member) {
        setMember({
          ...data.member,
          photoUrl: photoUrl(data.member.profile_photo_path) || photoPreview,
        });
      } else {
        setMember(null);
        setError("You are on the list. Check your email for your member ID.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const downloadCard = async () => {
    if (!cardRef.current || !member) return;
    const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
    const a = document.createElement("a");
    a.download = `${member.member_code}-id-card.png`;
    a.href = dataUrl;
    a.click();
  };

  if (member) {
    return (
      <div className="py-10" aria-live="polite">
        <p className="font-mono text-[13px] font-bold uppercase tracking-[1.5px] text-green">
          You are in
        </p>
        <h1 className="mt-2 font-display text-[clamp(30px,5vw,44px)] leading-tight">
          Welcome to Notion @ FUTMINNA, {member.full_name.split(" ")[0]}.
        </h1>
        <p className="mt-3 max-w-[560px] text-[16px] leading-relaxed text-muted">
          Your member ID is{" "}
          <b className="font-mono text-ink">{member.member_code}</b>. Keep it
          safe — it is your key for event registration and check-in. A welcome
          email is on its way to {member.email}.
        </p>
        <div className="mt-8">
          <IdCard ref={cardRef} member={member} />
        </div>
        <div className="mt-6 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={downloadCard}
            className="rounded-[10px] border-2 border-ink bg-green px-5 py-3 font-bold text-white shadow-card-sm"
          >
            Download ID card
          </button>
          <a
            href="https://chat.whatsapp.com/GyQ2Y5RPpAlGL1fM9l625i"
            target="_blank"
            rel="noopener"
            className="rounded-[10px] border-2 border-ink bg-card px-5 py-3 font-bold shadow-card-sm"
          >
            Join the WhatsApp group
          </a>
          <Link
            href="/#events"
            className="rounded-[10px] border-2 border-ink bg-card px-5 py-3 font-bold shadow-card-sm"
          >
            See upcoming events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="max-w-[560px]" noValidate={false}>
      <div className="space-y-5">
        <div>
          <label className={labelCls} htmlFor="full_name">
            Full name
          </label>
          <input
            id="full_name"
            className={inputCls}
            required
            minLength={3}
            autoComplete="name"
            placeholder="e.g. Aisha Bello"
            value={form.full_name}
            onChange={set("full_name")}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            type="email"
            className={inputCls}
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={set("email")}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="phone">
            Phone number <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="phone"
            type="tel"
            className={inputCls}
            autoComplete="tel"
            placeholder="0803 000 0000"
            value={form.phone}
            onChange={set("phone")}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="department">
              Department
            </label>
            <input
              id="department"
              className={inputCls}
              autoComplete="organization"
              placeholder="e.g. Mechatronics Engineering"
              value={form.department}
              onChange={set("department")}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="level">
              Level
            </label>
            <select
              id="level"
              className={inputCls}
              value={form.level}
              onChange={set("level")}
            >
              {["100", "200", "300", "400", "500", "600", "Graduate"].map((l) => (
                <option key={l} value={l}>
                  {l === "Graduate" ? "Graduate" : `${l} Level`}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="photo">
            Profile photo <span className="font-normal text-muted">(optional, JPG/PNG/WebP, max 2MB)</span>
          </label>
          <input
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="w-full rounded-[10px] border-2 border-ink bg-white px-4 py-3 text-[15px]"
            onChange={onPhoto}
          />
          {photoPreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoPreview}
              alt="Your selected profile photo"
              className="mt-3 h-24 w-24 rounded-[10px] border-2 border-ink object-cover"
            />
          )}
          <p className="mt-2 text-[13px] text-muted">
            We crop and shrink your photo on your phone before upload, so it
            stays small and clear on your ID card.
          </p>
        </div>
        {/* Honeypot — hidden from people, tempting to bots. */}
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={set("website")}
            />
          </label>
        </div>
        <p className="rounded-[10px] border-2 border-ink bg-green-soft px-4 py-3 text-[14px] leading-relaxed">
          <b>Privacy:</b> we only keep your name, email, phone, department,
          level and photo, and we use them to run the community — member ID,
          event registration and announcements. We never sell your data. Ask us
          at notionfutminna@gmail.com any time and we will delete your record.
        </p>
        {error && (
          <p role="alert" className="rounded-[10px] border-2 border-ink bg-[#FDECEC] px-4 py-3 text-[15px] font-semibold">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-[10px] border-2 border-ink bg-green px-5 py-3 text-[16px] font-bold text-white shadow-card-sm disabled:opacity-60 sm:w-auto"
        >
          {busy ? "Joining…" : "Register as a member"}
        </button>
      </div>
    </form>
  );
}
