export interface NotePlayed {
  id: number;
  session_id: number;
  note_number: number;
  velocity: number;
  timestamp: number;
  was_target: number;
  was_correct: number;
  time_to_press: number | null;
  level: number;
}

export interface CreateNotePlayedDTO {
  session_id: number;
  note_number: number;
  velocity: number;
  timestamp: number;
  was_target: boolean;
  was_correct: boolean;
  time_to_press: number | null;
  level: number;
}
