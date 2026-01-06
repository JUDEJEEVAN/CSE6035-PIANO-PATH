export interface LevelProgression {
  id: number;
  session_id: number;
  from_level: number;
  to_level: number;
  score_at_transition: number;
  timestamp: number;
  notes_played_in_level: number;
  mistakes_in_level: number;
}

export interface CreateLevelProgressionDTO {
  session_id: number;
  from_level: number;
  to_level: number;
  score_at_transition: number;
  timestamp: number;
  notes_played_in_level: number;
  mistakes_in_level: number;
}
