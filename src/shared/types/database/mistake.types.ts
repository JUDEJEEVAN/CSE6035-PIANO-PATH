export interface Mistake {
  id: number;
  session_id: number;
  target_note: number;
  wrong_note: number;
  timestamp: number;
  level: number;
  score_at_time: number | null;
}

export interface CreateMistakeDTO {
  session_id: number;
  target_note: number;
  wrong_note: number;
  timestamp: number;
  level: number;
  score_at_time: number | null;
}
