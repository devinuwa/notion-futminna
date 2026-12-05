export interface EventRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  starts_at: string;
  venue: string | null;
  flyer_path: string | null;
  capacity: number | null;
  status: "draft" | "published" | "past";
  event_type: "physical" | "online";
  recording_url: string | null;
  album_url: string | null;
  gallery_paths: string[];
  checkin_code: string | null;
  created_at: string;
}

export interface AnnouncementRow {
  id: string;
  title: string;
  body: string;
  kind: "announcement" | "winner" | "info";
  published_at: string;
  pinned: boolean;
  created_at: string;
}

export interface QuizWinnerRow {
  id: string;
  name: string;
  quiz_title: string;
  points: number;
  date: string;
  photo: string | null;
  created_at: string;
}

export interface QuizRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: "draft" | "live" | "ended";
  created_by: string | null;
  created_at: string;
  ended_at: string | null;
  winners_published_at: string | null;
}

export interface QuizQuestionRow {
  id: string;
  quiz_id: string;
  position: number;
  question: string;
  options: string[];
  correct_index: number;
  time_limit: number;
}

export interface QuizAttemptRow {
  id: string;
  quiz_id: string;
  player_name: string;
  member_id: string | null;
  score: number;
  correct_count: number;
  total_time_ms: number;
  finished_at: string | null;
  created_at: string;
}

export interface MemberRow {
  id: string;
  member_code: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  department: string | null;
  level: string | null;
  profile_photo_path: string | null;
  created_at: string;
}

export interface RegistrationRow {
  id: string;
  event_id: string;
  member_id: string | null;
  guest_name: string | null;
  guest_email: string | null;
  ticket_code: string;
  checked_in_at: string | null;
  checked_in_by: string | null;
  method: "qr" | "code" | "manual" | null;
  created_at: string;
}

export interface AdminTaskRow {
  id: string;
  title: string;
  details: string | null;
  assigned_to: string;
  assigned_by: string;
  status: "todo" | "doing" | "done";
  due_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmailCampaignRow {
  id: string;
  template: string;
  subject: string;
  audience: string;
  status: "queued" | "sending" | "sent" | "partial";
  sent_count: number;
  queued_count: number;
  created_at: string;
}
