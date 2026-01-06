export interface Session {
  id: number;
  start_time: number;
  end_time: number | null;
  level_at_start: number;
  level_at_end: number | null;
  score_at_start: number;
  score_at_end: number | null;
  total_notes_played: number;
  correct_notes: number;
  wrong_notes: number;
  created_at: number;
}

export interface CreateSessionDTO {
  user_id: number;
  start_time: number;
  level_at_start: number;
  score_at_start: number;
}

export interface UpdateSessionDTO {
  end_time: number;
  level_at_end: number;
  score_at_end: number;
  total_notes_played: number;
  correct_notes: number;
  wrong_notes: number;
}
