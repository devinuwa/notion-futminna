"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminTaskRow } from "@/lib/types";
import { formatDateTimeLocal } from "@/lib/format";

const input =
  "w-full rounded-[8px] border border-ink/25 bg-white px-3 py-2 text-[14px]";
const label = "mb-1 block text-[13px] font-bold";

const STATUSES = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "Doing" },
  { id: "done", label: "Done" },
] as const;
type Status = (typeof STATUSES)[number]["id"];

export interface AdminOption {
  email: string;
  label: string;
}

export default function TasksBoard({
  initialTasks,
  admins,
  me,
}: {
  initialTasks: AdminTaskRow[];
  admins: AdminOption[];
  me: string;
}) {
  const friendlyName = (email: string) =>
    admins.find((a) => a.email === email)?.label || email;
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [assignedTo, setAssignedTo] = useState(me || admins[0]?.email || "");
  const [dueAt, setDueAt] = useState("");
  const [filterAssignee, setFilterAssignee] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const call = async (method: string, payload: unknown) => {
    const res = await fetch("/api/admin/tasks", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Request failed");
    return json;
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("create");
    setError(null);
    try {
      const json = await call("POST", {
        title,
        details,
        assigned_to: assignedTo,
        due_at: dueAt ? new Date(dueAt).toISOString() : "",
      });
      setTasks((t) => [json.task as AdminTaskRow, ...t]);
      setTitle("");
      setDetails("");
      setDueAt("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the task.");
    } finally {
      setBusy(null);
    }
  };

  const setStatus = async (task: AdminTaskRow, status: Status) => {
    setBusy(task.id);
    setError(null);
    try {
      const json = await call("PATCH", { id: task.id, status });
      setTasks((t) => t.map((x) => (x.id === task.id ? (json.task as AdminTaskRow) : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the task.");
    } finally {
      setBusy(null);
    }
  };

  const remove = async (task: AdminTaskRow) => {
    if (!window.confirm(`Delete the task "${task.title}"?`)) return;
    setBusy(task.id);
    setError(null);
    try {
      await call("DELETE", { id: task.id });
      setTasks((t) => t.filter((x) => x.id !== task.id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the task.");
    } finally {
      setBusy(null);
    }
  };

  const visible = useMemo(
    () =>
      tasks.filter(
        (t) =>
          (filterAssignee === "all" || t.assigned_to === filterAssignee) &&
          (filterStatus === "all" || t.status === filterStatus),
      ),
    [tasks, filterAssignee, filterStatus],
  );
  const mine = visible.filter((t) => t.assigned_to === me && t.status !== "done");
  const others = visible.filter((t) => !(t.assigned_to === me && t.status !== "done"));

  const renderTask = (task: AdminTaskRow, highlight: boolean) => (
    <li
      key={task.id}
      className={`rounded-[10px] border bg-white px-4 py-3 ${
        highlight ? "border-2 border-green" : "border-ink/15"
      }`}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[220px] flex-1">
          <p className="text-[15px] font-bold">
            {task.title}
            {highlight && (
              <span className="ml-2 rounded-full bg-green-soft px-2 py-0.5 text-[12px] font-bold text-green">
                Assigned to you
              </span>
            )}
          </p>
          {task.details && (
            <p className="mt-1 text-[14px] leading-relaxed text-muted">{task.details}</p>
          )}
          <p className="mt-1 text-[12px] text-muted">
            For {friendlyName(task.assigned_to)} · from {task.assigned_by}
            {task.due_at ? ` · due ${formatDateTimeLocal(task.due_at)}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`status-${task.id}`}>
            Status for {task.title}
          </label>
          <select
            id={`status-${task.id}`}
            className="rounded-[8px] border border-ink/25 px-2 py-2 text-[13px]"
            value={task.status}
            disabled={busy === task.id}
            onChange={(e) => void setStatus(task, e.target.value as Status)}
          >
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void remove(task)}
            disabled={busy === task.id}
            className="rounded-[8px] border border-ink/25 px-3 py-2 text-[13px] font-semibold disabled:opacity-60"
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );

  return (
    <div>
      <form onSubmit={create} className="rounded-[10px] border border-ink/15 bg-white p-4">
        <h2 className="text-[16px] font-bold">New task</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label} htmlFor="task-title">Title</label>
            <input id="task-title" className={input} value={title}
              onChange={(e) => setTitle(e.target.value)} required minLength={2}
              placeholder="e.g. Book the hall for the next Build Session" />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="task-details">Details (optional)</label>
            <textarea id="task-details" className={input} rows={2} value={details}
              onChange={(e) => setDetails(e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="task-assignee">Assign to</label>
            <select id="task-assignee" className={input} value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}>
              {admins.map((a) => (
                <option key={a.email} value={a.email}>{a.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="task-due">Due (optional)</label>
            <input id="task-due" className={input} type="datetime-local" value={dueAt}
              onChange={(e) => setDueAt(e.target.value)} />
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-[14px] font-semibold text-[#9C1C1C]">{error}</p>}
        <button type="submit" disabled={busy === "create"}
          className="mt-4 rounded-[8px] border-2 border-ink bg-ink px-4 py-2 text-[14px] font-bold text-white disabled:opacity-60">
          {busy === "create" ? "Adding…" : "Add task"}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap gap-3">
        <div>
          <label className={label} htmlFor="filter-assignee">Assignee</label>
          <select id="filter-assignee" className={input} value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}>
            <option value="all">Everyone</option>
            {admins.map((a) => (
              <option key={a.email} value={a.email}>{a.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="filter-status">Status</label>
          <select id="filter-status" className={input} value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {tasks.length === 0 ? (
        <p className="mt-5 rounded-[10px] border border-dashed border-ink/30 bg-white px-4 py-6 text-[14px] text-muted">
          No tasks yet. Add the first one above.
        </p>
      ) : visible.length === 0 ? (
        <p className="mt-5 rounded-[10px] border border-dashed border-ink/30 bg-white px-4 py-6 text-[14px] text-muted">
          No tasks match those filters.
        </p>
      ) : (
        <>
          {mine.length > 0 && (
            <>
              <h2 className="mt-6 text-[16px] font-bold">Your open tasks</h2>
              <ul className="mt-3 grid gap-2">{mine.map((t) => renderTask(t, true))}</ul>
            </>
          )}
          {others.length > 0 && (
            <>
              <h2 className="mt-6 text-[16px] font-bold">
                {mine.length > 0 ? "Everything else" : "All tasks"}
              </h2>
              <ul className="mt-3 grid gap-2">{others.map((t) => renderTask(t, false))}</ul>
            </>
          )}
        </>
      )}
    </div>
  );
}
