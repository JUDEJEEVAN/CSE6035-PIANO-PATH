export interface NoteStatistic {
  id: number;
  note_number: number;
  total_attempts: number;
  correct_attempts: number;
  wrong_attempts: number;
  total_mistakes_as_target: number;
  total_played_when_wrong: number;
  average_velocity: number | null;
  fastest_time: number | null;
  slowest_time: number | null;
  average_time: number | null;
  last_practiced: number | null;
  updated_at: number;
}

export interface UpdateNoteStatisticDTO {
  total_attempts: number;
  correct_attempts: number;
  wrong_attempts: number;
  total_mistakes_as_target: number;
  total_played_when_wrong: number;
  average_velocity: number | null;
  fastest_time: number | null;
  slowest_time: number | null;
  average_time: number | null;
  last_practiced: number | null;
}
