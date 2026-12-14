"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

const input =
  "w-full rounded-[10px] border border-line bg-white px-4 py-3 text-[16px] placeholder:text-[#8A8A82]";
const label = "mb-2 block text-[14px] font-bold";

interface PlayQuestion {
  id: string;
  position: number;
  question: string;
  options: string[];
  timeLimit: number;
  correctIndex?: number;
}

interface LeaderRow {
  rank: number;
  name: string;
  score: number;
  correctCount: number;
}

interface ReviewItem {
  question: string;
  options: string[];
  correctIndex: number;
  chosenIndex: number | null;
  correct: boolean;
  points: number;
}

type Phase =
  | "loading"
  | "join"
  | "playing"
  | "waiting"
  | "ended"
  | "missing";

export default function QuizPlay({ slug }: { slug: string }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState<string | null>(null);
  const [questions, setQuestions] = useState<PlayQuestion[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderRow[]>([]);
  const [playerCount, setPlayerCount] = useState(0);

  const [mode, setMode] = useState<"member" | "name">("name");
  const [name, setName] = useState("");
  const [memberRef, setMemberRef] = useState("");
  const [website, setWebsite] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [index, setIndex] = useState(0);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [qStart, setQStart] = useState(0);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    timedOut: boolean;
    points: number;
  } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [review, setReview] = useState<ReviewItem[] | null>(null);

  const answering = useRef(false);
  const attemptKey = `quiz-attempt-${slug}`;

  const load = useCallback(async () => {
    const res = await fetch(`/api/quiz/${slug}`);
    if (!res.ok) {
      setPhase("missing");
      return null;
    }
    const data = await res.json();
    setTitle(data.quiz.title);
    setDescription(data.quiz.description);
    setQuestions(data.questions);
    setLeaderboard(data.leaderboard || []);
    setPlayerCount(data.playerCount || 0);
    return data;
  }, [slug]);

  // Initial load
  useEffect(() => {
    (async () => {
      const data = await load();
      if (!data) return;
      const saved =
        typeof window !== "undefined"
          ? window.localStorage.getItem(attemptKey)
          : null;
      if (data.quiz.status === "ended") {
        if (saved) setAttemptId(saved);
        setPhase("ended");
      } else {
        setPhase("join");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  // Poll while waiting for the host to end the quiz
  useEffect(() => {
    if (phase !== "waiting") return;
    const t = setInterval(async () => {
      const data = await load();
      if (data && data.quiz.status === "ended") setPhase("ended");
    }, 8000);
    return () => clearInterval(t);
  }, [phase, load]);

  // Fetch the personal review once the quiz has ended
  useEffect(() => {
    if (phase !== "ended" || !attemptId || review) return;
    (async () => {
      const res = await fetch(`/api/quiz/${slug}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId }),
      });
      if (res.ok) {
        const data = await res.json();
        setReview(data.review);
        setScore(data.score);
        setPlayerName(data.playerName);
      }
    })();
  }, [phase, attemptId, review, slug]);

  const current = questions[index];

  const submitAnswer = useCallback(
    async (chosen: number | null) => {
      if (!attemptId || !current || answering.current) return;
      answering.current = true;
      setSelected(chosen);
      const timeMs = Math.min(
        Date.now() - qStart,
        current.timeLimit * 1000,
      );
      try {
        const res = await fetch(`/api/quiz/${slug}/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attemptId,
            questionId: current.id,
            chosenIndex: chosen,
            timeMs: chosen === null ? current.timeLimit * 1000 : timeMs,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Answer failed.");
        setScore(data.totalScore);
        setFeedback({
          correct: !!data.correct,
          timedOut: !!data.timedOut,
          points: data.points || 0,
        });
        setTimeout(() => {
          setFeedback(null);
          setSelected(null);
          answering.current = false;
          setQStart(Date.now());
          if (data.finished) {
            setPhase("waiting");
          } else {
            setIndex((i) => i + 1);
          }
        }, 1500);
      } catch {
        answering.current = false;
        setFeedback({ correct: false, timedOut: false, points: 0 });
        setTimeout(() => {
          setFeedback(null);
          setSelected(null);
          setQStart(Date.now());
          setIndex((i) => i + 1);
        }, 1500);
      }
    },
    [attemptId, current, slug, qStart],
  );

  // Per-question countdown: a ticking clock state drives the display,
  // and the interval callback submits a timeout when time runs out.
  useEffect(() => {
    if (phase !== "playing" || !current || feedback || selected !== null)
      return;
    const t = setInterval(() => {
      const now = Date.now();
      setNowTs(now);
      const remain = current.timeLimit - (now - qStart) / 1000;
      if (remain <= 0) {
        clearInterval(t);
        submitAnswer(null);
      }
    }, 100);
    return () => clearInterval(t);
  }, [phase, current, feedback, selected, submitAnswer, qStart]);

  const timeLeft = current
    ? Math.max(
        0,
        Math.min(
          current.timeLimit,
          current.timeLimit - (nowTs - qStart) / 1000,
        ),
      )
    : 0;

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoining(true);
    setJoinError(null);
    try {
      const res = await fetch(`/api/quiz/${slug}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "member"
            ? { member_ref: memberRef, website }
            : { name, website },
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not join the quiz.");
      setAttemptId(data.attemptId);
      setPlayerName(data.playerName);
      window.localStorage.setItem(attemptKey, data.attemptId);
      setIndex(0);
      setScore(0);
      setQStart(Date.now());
      setPhase("playing");
    } catch (err) {
      setJoinError(
        err instanceof Error ? err.message : "Could not join the quiz.",
      );
    } finally {
      setJoining(false);
    }
  };

  if (phase === "loading") {
    return <p className="py-10 text-[15px] text-muted">Loading the quiz…</p>;
  }

  if (phase === "missing") {
    return (
      <div className="py-10">
        <h1 className="text-[26px] font-extrabold">Quiz not found</h1>
        <p className="mt-2 text-[15px] text-muted">
          This quiz link is not active. Check the link, or ask the host for a
          fresh one.
        </p>
        <p className="mt-4">
          <Link href="/" className="font-bold text-green hover:underline">
            Back to the home page
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="py-10">
      <p className="text-[12px] font-semibold uppercase tracking-[1.5px] text-green">
        Notion @ FUTMINNA quiz
      </p>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight">{title}</h1>
      {description && phase === "join" && (
        <p className="mt-2 max-w-[560px] text-[15px] leading-relaxed text-muted">
          {description}
        </p>
      )}

      {phase === "join" && (
        <form onSubmit={join} className="mt-6 max-w-[480px]">
          <p className="mb-4 text-[15px] leading-relaxed">
            {questions.length} questions, each with its own countdown. Correct
            answers earn up to 1,000 points, and faster answers earn more.
          </p>
          <div className="mb-5 flex gap-2" role="tablist" aria-label="Join type">
            {(["name", "member"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-full border border-line px-4 py-2 font-mono text-[13px] font-bold ${
                  mode === m ? "bg-ink text-white" : "bg-card hover:bg-green-soft"
                }`}
              >
                {m === "name" ? "Join with a name" : "I am a member"}
              </button>
            ))}
          </div>

          {mode === "name" ? (
            <div>
              <label className={label} htmlFor="player_name">
                Your name
              </label>
              <input
                id="player_name"
                className={input}
                required
                autoComplete="name"
                placeholder="The name that will show on the leaderboard"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          ) : (
            <div>
              <label className={label} htmlFor="member_ref">
                Member ID or member email
              </label>
              <input
                id="member_ref"
                className={input}
                required
                placeholder="NFM-26-0001 or you@example.com"
                value={memberRef}
                onChange={(e) => setMemberRef(e.target.value)}
              />
              <p className="mt-2 text-[13px] text-muted">
                Not a member yet?{" "}
                <Link href="/join" className="font-bold text-green hover:underline">
                  Register once here
                </Link>
              </p>
            </div>
          )}

          <div className="hidden" aria-hidden="true">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>

          {joinError && (
            <p role="alert" className="mt-4 rounded-[10px] border border-line bg-[#FDECEC] px-4 py-3 text-[15px] font-semibold">
              {joinError}
            </p>
          )}
          <button
            type="submit"
            disabled={joining}
            className="mt-5 w-full rounded-[10px] border border-line bg-green px-5 py-3 text-[16px] font-bold text-white disabled:opacity-60 sm:w-auto"
          >
            {joining ? "Joining…" : "Start the quiz"}
          </button>
        </form>
      )}

      {phase === "playing" && current && (
        <div className="mt-6 max-w-[640px]">
          <div className="flex items-center justify-between text-[13px] font-semibold text-muted">
            <span>
              Question {index + 1} of {questions.length}
            </span>
            <span aria-live="polite">Score: {score}</span>
          </div>
          <div
            className="mt-3 h-[10px] overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={current.timeLimit}
            aria-valuenow={Math.ceil(timeLeft)}
            aria-label="Time left for this question"
          >
            <div
              className={`h-full rounded-full ${timeLeft <= 5 ? "bg-[#C0392B]" : "bg-green"}`}
              style={{ width: `${(timeLeft / current.timeLimit) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-right font-mono text-[13px] font-bold">
            {Math.ceil(timeLeft)}s
          </p>

          <h2 className="mt-2 text-[22px] font-bold leading-snug">
            {current.question}
          </h2>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {current.options.map((opt, i) => {
              const picked = selected === i;
              const locked = selected !== null || feedback !== null;
              let cls =
                "border-line bg-card hover:bg-green-soft active:bg-green-soft";
              if (picked && !feedback) cls = "border-ink bg-ink text-white";
              if (picked && feedback)
                cls = feedback.correct
                  ? "border-green bg-green text-white"
                  : "border-[#C0392B] bg-[#FDECEC] text-ink";
              if (!picked && locked) cls = "border-line bg-card opacity-50";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={locked}
                  aria-pressed={picked}
                  onClick={() => submitAnswer(i)}
                  className={`flex min-h-[56px] items-center justify-between gap-3 rounded-[10px] border px-4 py-3 text-left text-[16px] font-semibold ${cls}`}
                >
                  <span>{opt}</span>
                  {picked && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className="h-5 w-5 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 10.5 8.2 14.5 16 6" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
          {selected !== null && !feedback && (
            <p aria-live="polite" className="mt-3 text-[14px] font-semibold">
              Answer locked in.
            </p>
          )}
          {feedback && (
            <div
              aria-live="polite"
              className={`mt-4 rounded-[10px] border border-line px-4 py-4 text-[16px] font-bold ${
                feedback.correct ? "bg-green-soft" : "bg-[#FDECEC]"
              }`}
            >
              {feedback.timedOut
                ? "Time up. No points for that one."
                : feedback.correct
                  ? `Correct. +${feedback.points} points.`
                  : "Not quite. No points for that one."}
            </div>
          )}
          <p className="mt-4 text-[13px] text-muted">Playing as {playerName}</p>
        </div>
      )}

      {phase === "waiting" && (
        <div className="mt-6 max-w-[560px]" aria-live="polite">
          <p className="rounded-[10px] border border-line bg-green-soft px-4 py-4 text-[16px]">
            You finished with <strong>{score} points</strong>. Well played,{" "}
            {playerName.split(" ")[0]}.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            The leaderboard and the correct answers appear here as soon as the
            host ends the quiz. Keep this page open, it checks on its own.
          </p>
        </div>
      )}

      {phase === "ended" && (
        <div className="mt-6 max-w-[640px]">
          <h2 className="text-[22px] font-bold">Leaderboard</h2>
          {leaderboard.length === 0 ? (
            <p className="mt-3 text-[15px] text-muted">
              Nobody finished this quiz.
            </p>
          ) : (
            <div className="mt-4">
              <div className="grid grid-cols-3 items-end gap-2 sm:gap-3">
                {[leaderboard[1], leaderboard[0], leaderboard[2]].map((row, i) =>
                  row ? (
                    <div
                      key={row.rank}
                      className={`flex flex-col items-center rounded-2xl px-2 text-center ${
                        row.rank === 1
                          ? "bg-[#2E6BE6] py-6 text-white shadow-[6px_6px_0_#111111]"
                          : "border border-line bg-card py-4"
                      }`}
                    >
                      <span
                        className={`flex items-center justify-center rounded-full font-mono font-bold ${
                          row.rank === 1
                            ? "h-14 w-14 bg-[#FFC800] text-[24px] text-ink"
                            : row.rank === 2
                              ? "h-11 w-11 bg-[#C0C8D4] text-[18px] text-ink"
                              : "h-11 w-11 bg-[#E08A3C] text-[18px] text-ink"
                        }`}
                      >
                        {row.rank}
                      </span>
                      <span
                        className={`mt-3 flex items-center justify-center rounded-full font-bold ${
                          row.rank === 1
                            ? "h-11 w-11 bg-white text-[18px] text-[#2E6BE6]"
                            : "h-9 w-9 bg-[#2E6BE6] text-[15px] text-white"
                        }`}
                      >
                        {row.name.charAt(0).toUpperCase()}
                      </span>
                      <span className="mt-2 w-full truncate text-[15px] font-bold">
                        {row.name}
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          row.rank === 1 ? "text-[22px] text-[#FFC800]" : "text-[17px] text-[#2E6BE6]"
                        }`}
                      >
                        {row.score}
                      </span>
                    </div>
                  ) : (
                    <div key={`empty-${i}`} />
                  ),
                )}
              </div>
              {leaderboard.length > 3 && (
                <ol className="mt-3 space-y-2">
                  {leaderboard.slice(3).map((row) => (
                    <li
                      key={row.rank}
                      className="flex items-center justify-between rounded-2xl border border-line bg-paper px-4 py-3"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFC800] font-mono text-[15px] font-bold text-ink">
                          {row.rank}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2E6BE6] text-[15px] font-bold text-white">
                          {row.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="text-[15px] font-semibold">{row.name}</span>
                      </span>
                      <span className="font-mono text-[16px] font-bold text-[#2E6BE6]">
                        {row.score}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
          <p className="mt-3 text-[13px] text-muted">
            {playerCount} player{playerCount === 1 ? "" : "s"} finished.
          </p>

          {(review || questions.some((q) => q.correctIndex !== undefined)) && (
            <>
              <h2 className="mt-8 text-[22px] font-bold">The answers</h2>
              <div className="mt-4 space-y-4">
                {(review ??
                  questions.map((q) => ({
                    question: q.question,
                    options: q.options,
                    correctIndex: q.correctIndex ?? -1,
                    chosenIndex: null,
                    correct: false,
                    points: 0,
                  }))
                ).map((item, i) => (
                  <div
                    key={i}
                    className="rounded-[10px] border border-line bg-card px-4 py-4"
                  >
                    <p className="text-[15px] font-bold">
                      {i + 1}. {item.question}
                    </p>
                    <ul className="mt-2 space-y-1 text-[14px]">
                      {item.options.map((opt, oi) => (
                        <li
                          key={oi}
                          className={
                            oi === item.correctIndex
                              ? "font-bold text-green"
                              : item.chosenIndex === oi
                                ? "font-semibold text-[#C0392B]"
                                : "text-muted"
                          }
                        >
                          {opt}
                          {oi === item.correctIndex ? " (correct answer)" : ""}
                          {item.chosenIndex === oi && oi !== item.correctIndex
                            ? " (your answer)"
                            : ""}
                          {item.chosenIndex === oi && oi === item.correctIndex
                            ? " (your answer)"
                            : ""}
                        </li>
                      ))}
                    </ul>
                    {review && (
                      <p className="mt-2 font-mono text-[12px] text-muted">
                        {item.points} points
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
