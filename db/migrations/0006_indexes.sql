-- 0006: supporting indexes found missing in the December 2026 QA.
-- Leaderboard queries filter quiz_attempts by quiz, the home page
-- orders events by start time, and answer review joins on question.

create index if not exists quiz_attempts_quiz_idx
  on public.quiz_attempts (quiz_id);

create index if not exists quiz_answers_question_idx
  on public.quiz_answers (question_id);

create index if not exists events_starts_idx
  on public.events (starts_at desc);
