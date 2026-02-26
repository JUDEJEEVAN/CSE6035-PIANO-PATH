export interface Song {
  id: number;
  title: string;
  difficulty: string;
  created_at: number;
}

export interface SongNote {
  id: number;
  song_id: number;
  position: number;
  note_number: number;
  duration_beats: number;
}
