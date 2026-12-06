"use client";

import { useCallback, useState } from "react";
import { photoUrl, siteAsset } from "@/lib/supabase/public";
import {
  downloadLeaderboardImage,
  downloadSpotlightFlyer,
} from "@/lib/quiz-images";
import { placeLabel } from "@/lib/quiz";

const input =
  "w-full rounded-[10px] border border-line bg-white px-4 py-3 text-[16px] placeholder:text-[#8A8A82]";
const label = "mb-2 block text-[14px] font-bold";
const btnPrimary =
  "rounded-[10px] border border-line bg-green px-5 py-3 text-[15px] font-bold text-white disabled:opacity-60";
const btnGhost =
  "rounded-[10px] border border-line bg-card px-4 py-2 text-[14px] font-bold disabled:opacity-60";

export interface QuizListRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: "draft" | "live" | "ended";
  questionCount: number;
  playerCount: number;
  winners_published_at: string | null;
}

interface EditQuestion {
  question: string;
  options: string[];
  correct_index: number;
  time_limit: number;
}

interface LeaderRow {
  rank: number;
  name: string;
  memberId: string | null;
  department: string | null;
  photo: string | null;
  score: number;
  correctCount: number;
  totalTimeMs: number;
}

const emptyQuestion = (): EditQuestion => ({
  question: "",
  options: ["", "", "", ""],
  correct_index: 0,
  time_limit: 15,
});

export default function QuizAdmin({
  initialQuizzes,
}: {
  initialQuizzes: QuizListRow[];
}) {
  const [quizzes, setQuizzes] = useState<QuizListRow[]>(initialQuizzes);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<QuizListRow | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<EditQuestion[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState(false);

  const [leaderboard, setLeaderboard] = useState<LeaderRow[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);
  const [imageBusy, setImageBusy] = useState<string | null>(null);
  const [spotPhoto, setSpotPhoto] = useState<{
    quizId: string;
    url: string;
  } | null>(null);

  const loadList = useCallback(async () => {
    const res = await fetch("/api/admin/quizzes");
    if (res.ok) {
      const data = await res.json();
      setQuizzes(data.quizzes);
    }
  }, []);

  const loadLeaderboard = useCallback(async (quizId: string) => {
    const res = await fetch(`/api/admin/quizzes/${quizId}/leaderboard`);
    if (res.ok) {
      const data = await res.json();
      setLeaderboard(data.leaderboard);
      setPublished(!!data.quiz.winnersPublishedAt);
    }
  }, []);

  const openQuiz = async (row: QuizListRow) => {
    setError(null);
    setSaveNote(null);
    setConfirmDelete(false);
    const res = await fetch(`/api/admin/quizzes/${row.id}`);
    if (!res.ok) {
      setError("Could not open that quiz.");
      return;
    }
    const data = await res.json();
    setSelected(row);
    setTitle(data.quiz.title);
    setDescription(data.quiz.description || "");
    setQuestions(
      (data.questions || []).map(
        (q: {
          question: string;
          options: string[];
          correct_index: number;
          time_limit: number;
        }) => ({
          question: q.question,
          options: q.options,
          correct_index: q.correct_index,
          time_limit: q.time_limit,
        }),
      ),
    );
    setLeaderboard([]);
    if (row.status !== "draft") loadLeaderboard(row.id);
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, description: newDescription }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not create the quiz.");
      setNewTitle("");
      setNewDescription("");
      await loadList();
      openQuiz({ ...data.quiz, questionCount: 0, playerCount: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the quiz.");
    } finally {
      setCreating(false);
    }
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    setSaveNote(null);
    setError(null);
    try {
      const res = await fetch(`/api/admin/quizzes/${selected.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, questions }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save.");
      setSaveNote("Saved.");
      await loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (status: "live" | "ended" | "draft") => {
    if (!selected) return;
    setError(null);
    const res = await fetch(`/api/admin/quizzes/${selected.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Could not change the status.");
      return;
    }
    const updated = { ...selected, status };
    setSelected(updated);
    await loadList();
    if (status !== "draft") loadLeaderboard(selected.id);
  };

  const remove = async () => {
    if (!selected) return;
    await fetch(`/api/admin/quizzes/${selected.id}`, { method: "DELETE" });
    setSelected(null);
    setConfirmDelete(false);
    await loadList();
  };

  const publishWinners = async () => {
    if (!selected) return;
    setPublishing(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/quizzes/${selected.id}/publish-winners`,
        { method: "POST" },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not publish winners.");
      setPublished(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish winners.");
    } finally {
      setPublishing(false);
    }
  };

  const shareUrl = selected
    ? `https://notion-futminna.vercel.app/q/${selected.slug}`
    : "";

  const leaderboardImage = async () => {
    if (!selected) return;
    setImageBusy("leaderboard");
    try {
      await downloadLeaderboardImage({
        quizTitle: selected.title,
        dateLabel: new Date().toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        rows: leaderboard,
        lockupUrl: siteAsset("lockup.png"),
        filename: `${selected.slug}-leaderboard.png`,
      });
    } catch {
      setError("The leaderboard image could not be made. Try again.");
    } finally {
      setImageBusy(null);
    }
  };

  const onSpotPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selected) return;
    if (!file.type.startsWith("image/")) {
      setError("That file is not an image. Pick a photo instead.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      setSpotPhoto({ quizId: selected.id, url: String(reader.result) });
    reader.onerror = () => setError("That photo could not be read.");
    reader.readAsDataURL(file);
  };

  const spotlight = async () => {
    if (!selected || leaderboard.length === 0) return;
    const winner = leaderboard[0];
    setImageBusy("spotlight");
    try {
      await downloadSpotlightFlyer({
        name: winner.name,
        department: winner.department,
        quizTitle: selected.title,
        points: winner.score,
        place: placeLabel(winner.rank),
        photoUrl:
          spotPhoto && spotPhoto.quizId === selected.id
            ? spotPhoto.url
            : photoUrl(winner.photo),
        lockupUrl: siteAsset("lockup.png"),
        filename: `${selected.slug}-spotlight.png`,
      });
    } catch {
      setError("The spotlight flyer could not be made. Try again.");
    } finally {
      setImageBusy(null);
    }
  };

  const patchQuestion = (i: number, patch: Partial<EditQuestion>) => {
    setQuestions((qs) =>
      qs.map((q, qi) => (qi === i ? { ...q, ...patch } : q)),
    );
  };

  return (
    <div>
      <h1 className="text-[24px] font-extrabold">Quiz</h1>
      <p className="mt-1 max-w-[560px] text-[14px] leading-relaxed text-muted">
        Build a quiz, publish it, share the link, then end it to reveal the
        leaderboard and the answers.
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-[10px] border border-line bg-[#FDECEC] px-4 py-3 text-[15px] font-semibold">
          {error}
        </p>
      )}

      {!selected && (
        <>
          <form onSubmit={create} className="mt-6 max-w-[520px] space-y-4">
            <div>
              <label className={label} htmlFor="new_quiz_title">
                New quiz title
              </label>
              <input
                id="new_quiz_title"
                className={input}
                required
                placeholder="e.g. Student OS Recap Night"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>
            <div>
              <label className={label} htmlFor="new_quiz_desc">
                Short description (optional)
              </label>
              <input
                id="new_quiz_desc"
                className={input}
                placeholder="What is this quiz about?"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
            <button type="submit" disabled={creating} className={btnPrimary}>
              {creating ? "Creating…" : "Create quiz"}
            </button>
          </form>

          <div className="mt-8 space-y-3">
            {quizzes.length === 0 && (
              <p className="text-[15px] text-muted">No quizzes yet.</p>
            )}
            {quizzes.map((q) => (
              <div
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-card px-4 py-3"
              >
                <div>
                  <p className="text-[16px] font-bold">{q.title}</p>
                  <p className="mt-1 font-mono text-[12px] text-muted">
                    /q/{q.slug} · {q.questionCount} questions · {q.playerCount}{" "}
                    finished players
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[12px] font-bold ${
                      q.status === "live"
                        ? "bg-green-soft text-green-deep"
                        : q.status === "ended"
                          ? "bg-line text-ink"
                          : "bg-paper text-muted"
                    }`}
                  >
                    {q.status.toUpperCase()}
                  </span>
                  <button type="button" className={btnGhost} onClick={() => openQuiz(q)}>
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {selected && (
        <div className="mt-6">
          <button
            type="button"
            className="font-bold text-green hover:underline"
            onClick={() => {
              setSelected(null);
              loadList();
            }}
          >
            ← All quizzes
          </button>

          <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_380px]">
            <div>
              <div className="max-w-[560px] space-y-4">
                <div>
                  <label className={label} htmlFor="quiz_title">
                    Title
                  </label>
                  <input
                    id="quiz_title"
                    className={input}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className={label} htmlFor="quiz_desc">
                    Description
                  </label>
                  <input
                    id="quiz_desc"
                    className={input}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>

              <h2 className="mt-8 text-[18px] font-bold">
                Questions ({questions.length})
              </h2>
              <div className="mt-4 space-y-4">
                {questions.map((q, i) => (
                  <div
                    key={i}
                    className="rounded-[10px] border border-line bg-card px-4 py-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[12px] font-bold text-muted">
                        QUESTION {i + 1}
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className={btnGhost}
                          disabled={i === 0}
                          onClick={() => {
                            const qs = [...questions];
                            [qs[i - 1], qs[i]] = [qs[i], qs[i - 1]];
                            setQuestions(qs);
                          }}
                        >
                          Up
                        </button>
                        <button
                          type="button"
                          className={btnGhost}
                          disabled={i === questions.length - 1}
                          onClick={() => {
                            const qs = [...questions];
                            [qs[i + 1], qs[i]] = [qs[i], qs[i + 1]];
                            setQuestions(qs);
                          }}
                        >
                          Down
                        </button>
                        <button
                          type="button"
                          className={btnGhost}
                          onClick={() =>
                            setQuestions(questions.filter((_, qi) => qi !== i))
                          }
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <input
                      className={`${input} mt-3`}
                      placeholder="Type the question"
                      value={q.question}
                      onChange={(e) =>
                        patchQuestion(i, { question: e.target.value })
                      }
                    />
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, oi) => (
                        <label
                          key={oi}
                          className="flex items-center gap-3 text-[14px]"
                        >
                          <input
                            type="radio"
                            name={`correct-${i}`}
                            checked={q.correct_index === oi}
                            onChange={() =>
                              patchQuestion(i, { correct_index: oi })
                            }
                            aria-label={`Mark option ${oi + 1} as the correct answer`}
                          />
                          <input
                            className={input}
                            placeholder={`Option ${oi + 1}`}
                            value={opt}
                            onChange={(e) => {
                              const options = [...q.options];
                              options[oi] = e.target.value;
                              patchQuestion(i, { options });
                            }}
                          />
                        </label>
                      ))}
                    </div>
                    <p className="mt-2 text-[12px] text-muted">
                      Pick the radio button beside the correct answer.
                    </p>
                    <label className="mt-3 flex items-center gap-3 text-[14px] font-semibold">
                      Time limit (seconds)
                      <input
                        type="number"
                        min={5}
                        max={120}
                        className="w-[90px] rounded-[10px] border border-line bg-white px-3 py-2"
                        value={q.time_limit}
                        onChange={(e) =>
                          patchQuestion(i, {
                            time_limit: Number(e.target.value) || 15,
                          })
                        }
                      />
                    </label>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => setQuestions([...questions, emptyQuestion()])}
                >
                  Add question
                </button>
                <button
                  type="button"
                  className={btnPrimary}
                  disabled={saving || selected.status === "ended"}
                  onClick={save}
                >
                  {saving ? "Saving…" : "Save quiz"}
                </button>
                {saveNote && (
                  <span className="self-center text-[14px] font-semibold text-green">
                    {saveNote}
                  </span>
                )}
              </div>
            </div>

            <aside>
              <div className="rounded-[10px] border border-line bg-card px-4 py-4">
                <p className="text-[14px] font-bold">Status: {selected.status}</p>
                {selected.status !== "draft" && (
                  <div className="mt-3">
                    <p className="text-[13px] text-muted">Share this link:</p>
                    <p className="mt-1 break-all font-mono text-[13px]">{shareUrl}</p>
                    <button
                      type="button"
                      className={`${btnGhost} mt-2`}
                      onClick={async () => {
                        await navigator.clipboard.writeText(shareUrl);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                    >
                      {copied ? "Copied" : "Copy link"}
                    </button>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {selected.status === "draft" && (
                    <button type="button" className={btnPrimary} onClick={() => setStatus("live")}>
                      Publish quiz
                    </button>
                  )}
                  {selected.status === "live" && (
                    <>
                      <button type="button" className={btnPrimary} onClick={() => setStatus("ended")}>
                        End quiz
                      </button>
                      <button type="button" className={btnGhost} onClick={() => setStatus("draft")}>
                        Back to draft
                      </button>
                    </>
                  )}
                </div>
                {selected.status === "ended" && (
                  <p className="mt-3 text-[13px] leading-relaxed text-muted">
                    The quiz is closed. Players can now see the leaderboard and
                    the correct answers on the quiz page.
                  </p>
                )}
                <div className="mt-5 border-t border-line pt-4">
                  {confirmDelete ? (
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold">
                        Delete this quiz and all its results?
                      </span>
                      <button type="button" className={btnGhost} onClick={remove}>
                        Yes, delete
                      </button>
                      <button
                        type="button"
                        className={btnGhost}
                        onClick={() => setConfirmDelete(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="text-[13px] font-semibold text-[#C0392B] hover:underline"
                      onClick={() => setConfirmDelete(true)}
                    >
                      Delete quiz
                    </button>
                  )}
                </div>
              </div>

              {selected.status !== "draft" && (
                <div className="mt-4 rounded-[10px] border border-line bg-card px-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[14px] font-bold">
                      Leaderboard ({leaderboard.length})
                    </p>
                    <button
                      type="button"
                      className={btnGhost}
                      onClick={() => loadLeaderboard(selected.id)}
                    >
                      Refresh
                    </button>
                  </div>
                  {leaderboard.length === 0 ? (
                    <p className="mt-3 text-[13px] text-muted">
                      No finished players yet.
                    </p>
                  ) : (
                    <ol className="mt-3 space-y-2">
                      {leaderboard.slice(0, 10).map((row) => (
                        <li
                          key={row.rank}
                          className="flex items-center justify-between text-[14px]"
                        >
                          <span>
                            <span className="mr-2 font-mono font-bold">
                              {row.rank}.
                            </span>
                            {row.name}
                          </span>
                          <span className="font-mono font-bold">
                            {row.score} pts
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                  {selected.status === "ended" && leaderboard.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-line pt-4">
                      <button
                        type="button"
                        className={btnPrimary}
                        disabled={publishing || published}
                        onClick={publishWinners}
                      >
                        {published
                          ? "Top 3 are on the main site"
                          : publishing
                            ? "Publishing…"
                            : "Publish top 3 to main site"}
                      </button>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={btnGhost}
                          disabled={imageBusy !== null}
                          onClick={leaderboardImage}
                        >
                          {imageBusy === "leaderboard"
                            ? "Making image…"
                            : "Download leaderboard image"}
                        </button>
                        <button
                          type="button"
                          className={btnGhost}
                          disabled={imageBusy !== null}
                          onClick={spotlight}
                        >
                          {imageBusy === "spotlight"
                            ? "Making flyer…"
                            : "Spotlight flyer for the winner"}
                        </button>
                        <label className={`${btnGhost} cursor-pointer`}>
                          Upload winner photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={onSpotPhoto}
                          />
                        </label>
                      </div>
                      {spotPhoto && spotPhoto.quizId === selected.id && (
                        <p className="text-[13px] text-muted">
                          Winner photo ready. It will be used on the spotlight
                          flyer.{" "}
                          <button
                            type="button"
                            className="font-bold text-green hover:underline"
                            onClick={() => setSpotPhoto(null)}
                          >
                            Remove
                          </button>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
