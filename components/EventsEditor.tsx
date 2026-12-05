"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { EventRow } from "@/lib/types";
import { formatDateTimeLocal, formatEventDate } from "@/lib/format";
import { photoUrl } from "@/lib/supabase/public";
import { buildWhatsAppShareUrl, SITE_ORIGIN } from "@/lib/share";
import { downloadCertificate } from "@/lib/certificates";

const input =
  "w-full rounded-[8px] border border-ink/25 bg-white px-3 py-2 text-[14px]";
const label = "mb-1 block text-[13px] font-bold";
const smallBtn =
  "rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold";

interface Draft {
  title: string;
  slug: string;
  description: string;
  starts_at: string;
  venue: string;
  capacity: string;
  status: string;
  flyer_path: string;
  event_type: string;
  recording_url: string;
  album_url: string;
  gallery_paths: string[];
}

const emptyDraft: Draft = {
  title: "",
  slug: "",
  description: "",
  starts_at: "",
  venue: "Window on America, FUTMinna Main Library",
  capacity: "",
  status: "draft",
  flyer_path: "",
  event_type: "physical",
  recording_url: "",
  album_url: "",
  gallery_paths: [],
};

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface Registration {
  id: string;
  name: string;
  email: string;
  ticketCode: string;
  memberCode: string | null;
  isMember: boolean;
  checkedInAt: string | null;
  registeredAt: string;
}

function csvEscape(v: string): string {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

function MembersPanel({ event }: { event: EventRow }) {
  const [regs, setRegs] = useState<Registration[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [certBusy, setCertBusy] = useState(false);

  const load = async () => {
    const res = await fetch(`/api/admin/events/${event.id}/registrations`);
    const data = await res.json().catch(() => ({}));
    if (res.ok) setRegs(data.registrations as Registration[]);
    else setError(data.error || "Could not load the list.");
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/admin/events/${event.id}/registrations`);
      const data = await res.json().catch(() => ({}));
      if (cancelled) return;
      if (res.ok) setRegs(data.registrations as Registration[]);
      else setError(data.error || "Could not load the list.");
    })();
    return () => {
      cancelled = true;
    };
  }, [event.id]);

  const patch = async (id: string, body: Record<string, unknown>) => {
    const res = await fetch(`/api/admin/events/${event.id}/registrations`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationId: id, ...body }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Update failed");
  };

  const saveEdit = async (r: Registration) => {
    try {
      await patch(r.id, { name: editName, email: editEmail });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  };

  const toggleCheckin = async (r: Registration) => {
    try {
      await patch(r.id, { checkedIn: !r.checkedInAt });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  };

  const removeReg = async (r: Registration) => {
    const res = await fetch(
      `/api/admin/events/${event.id}/registrations?registrationId=${r.id}`,
      { method: "DELETE" },
    );
    if (res.ok) {
      setConfirmRemove(null);
      await load();
    } else {
      setError("Remove failed. Try again.");
    }
  };

  const exportCsv = () => {
    if (!regs) return;
    const rows = [
      ["Name", "Email", "Ticket code", "Member code", "Checked in", "Registered at"],
      ...regs.map((r) => [
        r.name,
        r.email,
        r.ticketCode,
        r.memberCode || "",
        r.checkedInAt ? "Yes" : "No",
        r.registeredAt,
      ]),
    ];
    const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `registrations-${event.slug}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const certFor = (r: Registration) =>
    downloadCertificate({
      attendeeName: r.name,
      eventTitle: event.title,
      eventDate: event.starts_at,
      venue: event.venue,
      ticketCode: r.ticketCode,
    });

  const certAll = async () => {
    if (!regs) return;
    setCertBusy(true);
    for (const r of regs) {
      await certFor(r);
      await new Promise((res) => setTimeout(res, 350));
    }
    setCertBusy(false);
  };

  if (error && !regs) {
    return <p className="mt-3 text-[13px] font-semibold text-[#9C1C1C]">{error}</p>;
  }
  if (!regs) {
    return <p className="mt-3 text-[13px] text-muted">Loading the list…</p>;
  }

  return (
    <div className="mt-4 border-t border-ink/10 pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[14px] font-bold">
          Registered members ({regs.length})
        </p>
        <span className="flex-1" />
        <button type="button" className={smallBtn} onClick={exportCsv}>
          Export CSV
        </button>
        <button
          type="button"
          className={smallBtn}
          onClick={certAll}
          disabled={certBusy || regs.length === 0}
        >
          {certBusy ? "Preparing…" : "Download all certificates"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-[13px] font-semibold text-[#9C1C1C]">
          {error}
        </p>
      )}
      {regs.length === 0 ? (
        <p className="mt-2 text-[13px] text-muted">
          Nobody has registered for this event yet.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-ink/10 text-muted">
                <th className="py-1.5 pr-3 font-semibold">Name</th>
                <th className="py-1.5 pr-3 font-semibold">Email</th>
                <th className="py-1.5 pr-3 font-semibold">Ticket</th>
                <th className="py-1.5 pr-3 font-semibold">Status</th>
                <th className="py-1.5 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {regs.map((r) => (
                <tr key={r.id} className="border-b border-ink/5 align-top">
                  <td className="py-2 pr-3">
                    {editing === r.id ? (
                      <input
                        className={input}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Name"
                      />
                    ) : (
                      <>
                        <span className="font-semibold">{r.name}</span>
                        {r.memberCode && (
                          <span className="block font-mono text-[11px] text-muted">
                            {r.memberCode}
                          </span>
                        )}
                      </>
                    )}
                  </td>
                  <td className="py-2 pr-3">
                    {editing === r.id ? (
                      <input
                        className={input}
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        aria-label="Email"
                      />
                    ) : (
                      r.email || "Not given"
                    )}
                  </td>
                  <td className="py-2 pr-3 font-mono">{r.ticketCode}</td>
                  <td className="py-2 pr-3">
                    {r.checkedInAt ? "Checked in" : "Not checked in"}
                  </td>
                  <td className="py-2">
                    {editing === r.id ? (
                      <span className="flex gap-1.5">
                        <button type="button" className={smallBtn} onClick={() => saveEdit(r)}>
                          Save
                        </button>
                        <button type="button" className={smallBtn} onClick={() => setEditing(null)}>
                          Cancel
                        </button>
                      </span>
                    ) : confirmRemove === r.id ? (
                      <span className="flex gap-1.5">
                        <span className="text-[12px] font-semibold">Remove?</span>
                        <button type="button" className={smallBtn} onClick={() => removeReg(r)}>
                          Yes
                        </button>
                        <button type="button" className={smallBtn} onClick={() => setConfirmRemove(null)}>
                          No
                        </button>
                      </span>
                    ) : (
                      <span className="flex flex-wrap gap-1.5">
                        {!r.isMember && (
                          <button
                            type="button"
                            className={smallBtn}
                            onClick={() => {
                              setEditing(r.id);
                              setEditName(r.name);
                              setEditEmail(r.email);
                            }}
                          >
                            Edit
                          </button>
                        )}
                        <button type="button" className={smallBtn} onClick={() => toggleCheckin(r)}>
                          {r.checkedInAt ? "Undo check-in" : "Check in"}
                        </button>
                        <button type="button" className={smallBtn} onClick={() => certFor(r)}>
                          Certificate
                        </button>
                        <button
                          type="button"
                          className={`${smallBtn} text-[#9C1C1C]`}
                          onClick={() => setConfirmRemove(r.id)}
                        >
                          Remove
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function EventsEditor({
  initial,
  regCounts,
  checkinCounts,
}: {
  initial: EventRow[];
  regCounts: Record<string, number>;
  checkinCounts: Record<string, number>;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedEvent, setSavedEvent] = useState<EventRow | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [openPanel, setOpenPanel] = useState<string | null>(null);

  const copyLink = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(`${SITE_ORIGIN}/e/${slug}`);
      setCopied(slug);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setError("Copy failed. Long-press the link to copy it.");
    }
  };

  const uploadTo = async (endpoint: string, field: string, file: File) => {
    const fd = new FormData();
    fd.append(field, file);
    const res = await fetch(endpoint, { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return data.path as string;
  };

  const uploadFlyer = async (file: File) => {
    const path = await uploadTo("/api/admin/events/flyer", "flyer", file);
    setDraft((d) => ({ ...d, flyer_path: path }));
  };

  const uploadGallery = async (files: FileList) => {
    for (const file of Array.from(files)) {
      const path = await uploadTo("/api/admin/events/gallery", "photo", file);
      setDraft((d) => ({ ...d, gallery_paths: [...d.gallery_paths, path] }));
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/events", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          capacity: draft.capacity ? Number(draft.capacity) : null,
          flyer_path: draft.flyer_path || null,
          id: editingId || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Save failed");
      const saved = data.event as EventRow;
      setItems((prev) =>
        editingId ? prev.map((ev) => (ev.id === saved.id ? saved : ev)) : [saved, ...prev],
      );
      setSavedEvent(saved);
      setDraft(emptyDraft);
      setEditingId(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this event and all its registrations?")) return;
    const res = await fetch(`/api/admin/events?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((ev) => ev.id !== id));
      router.refresh();
    } else {
      setError("Delete failed. Try again.");
    }
  };

  const startEdit = (ev: EventRow) => {
    setEditingId(ev.id);
    setSavedEvent(null);
    setDraft({
      title: ev.title,
      slug: ev.slug,
      description: ev.description || "",
      starts_at: toLocalInput(ev.starts_at),
      venue: ev.venue || "",
      capacity: ev.capacity ? String(ev.capacity) : "",
      status: ev.status,
      flyer_path: ev.flyer_path || "",
      event_type: ev.event_type || "physical",
      recording_url: ev.recording_url || "",
      album_url: ev.album_url || "",
      gallery_paths: ev.gallery_paths || [],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));

  const isOnline = draft.event_type === "online";

  return (
    <div>
      <form onSubmit={save} className="rounded-[10px] border border-ink/15 bg-white p-4">
        <h2 className="text-[16px] font-bold">{editingId ? "Edit event" : "New event"}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-title">Title</label>
            <input id="ev-title" className={input} required minLength={3} value={draft.title} onChange={set("title")} />
          </div>
          <div>
            <label className={label} htmlFor="ev-slug">Link slug (blank = from title)</label>
            <input id="ev-slug" className={input} value={draft.slug} onChange={set("slug")} placeholder="e.g. build-session-2" />
          </div>
          <div>
            <label className={label} htmlFor="ev-status">Status</label>
            <select id="ev-status" className={input} value={draft.status} onChange={set("status")}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published (registration open)</option>
              <option value="past">Past</option>
            </select>
          </div>
          <div>
            <label className={label} htmlFor="ev-type">Event type</label>
            <select id="ev-type" className={input} value={draft.event_type} onChange={set("event_type")}>
              <option value="physical">Physical (in person)</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div>
            <label className={label} htmlFor="ev-starts">Starts at</label>
            <input id="ev-starts" className={input} required type="datetime-local" value={draft.starts_at} onChange={set("starts_at")} />
          </div>
          <div>
            <label className={label} htmlFor="ev-capacity">Capacity (blank = no limit)</label>
            <input id="ev-capacity" className={input} type="number" min={1} value={draft.capacity} onChange={set("capacity")} />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-venue">
              {isOnline ? "Where it holds (platform or meeting note)" : "Venue"}
            </label>
            <input id="ev-venue" className={input} value={draft.venue} onChange={set("venue")} />
          </div>
          {isOnline && (
            <div className="sm:col-span-2">
              <label className={label} htmlFor="ev-recording">Recording link (shown on the event page)</label>
              <input id="ev-recording" className={input} value={draft.recording_url} onChange={set("recording_url")} placeholder="https://…" />
            </div>
          )}
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-desc">Description</label>
            <textarea id="ev-desc" className={input} rows={3} value={draft.description} onChange={set("description")} />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-flyer">Flyer image</label>
            <input
              id="ev-flyer"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={input}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  try {
                    await uploadFlyer(f);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Flyer upload failed");
                  }
                }
              }}
            />
            {draft.flyer_path && (
              <p className="mt-1 font-mono text-[12px] text-muted">
                Flyer set: {draft.flyer_path}
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-album">Photo album link (after the event)</label>
            <input id="ev-album" className={input} value={draft.album_url} onChange={set("album_url")} placeholder="https://photos.app.goo.gl/…" />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-gallery">Event photos (shown as a slideshow on the event page)</label>
            <input
              id="ev-gallery"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className={input}
              onChange={async (e) => {
                if (e.target.files?.length) {
                  try {
                    await uploadGallery(e.target.files);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Photo upload failed");
                  }
                  e.target.value = "";
                }
              }}
            />
            {draft.gallery_paths.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {draft.gallery_paths.map((p) => {
                  const url = photoUrl(p);
                  return (
                    <span key={p} className="relative inline-block">
                      {url && (
                        <Image src={url} alt="Event photo" width={84} height={64} className="h-16 w-[84px] rounded-[6px] border border-line object-cover" />
                      )}
                      <button
                        type="button"
                        aria-label="Remove photo"
                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[13px] font-bold text-white"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            gallery_paths: d.gallery_paths.filter((x) => x !== p),
                          }))
                        }
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-[14px] font-semibold text-[#9C1C1C]">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button type="submit" disabled={busy}
            className="rounded-[8px] border border-line bg-green px-4 py-2 text-[14px] font-bold text-white disabled:opacity-60">
            {busy ? "Saving…" : editingId ? "Save changes" : "Create event"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setDraft(emptyDraft); }}
              className="rounded-[8px] border border-ink/25 px-4 py-2 text-[14px] font-semibold">
              Cancel
            </button>
          )}
        </div>
        <p className="mt-3 text-[13px] text-muted">
          Publishing generates the public link <span className="font-mono">/e/your-slug</span> on
          this site, and every event gets a check-in code automatically.
        </p>
      </form>

      {savedEvent && (
        <div className="mt-4 rounded-[10px] border border-green bg-green-soft p-4">
          <p className="text-[15px] font-bold">
            {savedEvent.status === "draft"
              ? "Event saved as a draft. Publish it to open registration."
              : "Event saved. Share the registration link:"}
          </p>
          <p className="mt-1 break-all font-mono text-[14px]">
            {SITE_ORIGIN}/e/{savedEvent.slug}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={smallBtn} onClick={() => copyLink(savedEvent.slug)}>
              {copied === savedEvent.slug ? "Copied" : "Copy link"}
            </button>
            <a
              className={smallBtn}
              target="_blank"
              rel="noreferrer"
              href={buildWhatsAppShareUrl({
                title: savedEvent.title,
                slug: savedEvent.slug,
                dateLabel: formatEventDate(savedEvent.starts_at),
                venue: savedEvent.venue,
                upcoming: savedEvent.status === "published",
              })}
            >
              Share on WhatsApp
            </a>
            <Link className={smallBtn} href={`/e/${savedEvent.slug}`}>
              Open the page
            </Link>
            <button type="button" className={smallBtn} onClick={() => setSavedEvent(null)}>
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {items.length === 0 && (
          <p className="rounded-[10px] border border-dashed border-ink/30 bg-white px-4 py-6 text-[14px] text-muted">
            No events yet. Create the first one above.
          </p>
        )}
        {items.map((ev) => (
          <article key={ev.id} className="rounded-[10px] border border-ink/15 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-green">
                  {ev.status} · {ev.event_type === "online" ? "Online" : "Physical"} · {formatDateTimeLocal(ev.starts_at)}
                </p>
                <h3 className="mt-1 text-[16px] font-bold">{ev.title}</h3>
                <p className="mt-1 text-[13px] text-muted">
                  {regCounts[ev.id] ?? 0} registered · {checkinCounts[ev.id] ?? 0} checked in
                  {ev.capacity ? ` · capacity ${ev.capacity}` : ""} · check-in code{" "}
                  <span className="font-mono font-bold text-ink">{ev.checkin_code || "Not set"}</span>
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px]">
                  <span className="font-mono">{SITE_ORIGIN}/e/{ev.slug}</span>
                  <button type="button" className="font-bold text-green hover:underline" onClick={() => copyLink(ev.slug)}>
                    {copied === ev.slug ? "Copied" : "Copy link"}
                  </button>
                </p>
                {photoUrl(ev.flyer_path) && <span className="sr-only">Has a flyer</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/e/${ev.slug}`} className={smallBtn}>
                  Public page
                </Link>
                <Link href={`/admin/events/${ev.id}/checkin`} className={smallBtn}>
                  Check-in
                </Link>
                <button
                  type="button"
                  onClick={() => setOpenPanel(openPanel === ev.id ? null : ev.id)}
                  className={smallBtn}
                >
                  {openPanel === ev.id ? "Hide members" : "Registered members"}
                </button>
                <button type="button" onClick={() => startEdit(ev)} className={smallBtn}>
                  Edit
                </button>
                <button type="button" onClick={() => remove(ev.id)} className={`${smallBtn} text-[#9C1C1C]`}>
                  Delete
                </button>
              </div>
            </div>
            {openPanel === ev.id && <MembersPanel event={ev} />}
          </article>
        ))}
      </div>
    </div>
  );
}
