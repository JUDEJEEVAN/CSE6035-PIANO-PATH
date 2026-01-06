-- Songs table
CREATE TABLE IF NOT EXISTS songs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Beginner',
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
);

CREATE TABLE IF NOT EXISTS song_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  note_number INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_song_notes_song_id ON song_notes(song_id);

-- Pre-seeded songs (C4-B4 white keys only, MIDI numbers)
INSERT INTO songs (title, difficulty) VALUES ('Mary Had a Little Lamb', 'Beginner');
INSERT INTO songs (title, difficulty) VALUES ('Frere Jacques', 'Beginner');
INSERT INTO songs (title, difficulty) VALUES ('Twinkle Twinkle', 'Beginner');
INSERT INTO songs (title, difficulty) VALUES ('Hot Cross Buns', 'Beginner');

-- Mary Had a Little Lamb: E4 D4 C4 D4 E4 E4 E4 D4 D4 D4 E4 G4 G4
INSERT INTO song_notes (song_id, position, note_number) VALUES
  (1, 0, 64), (1, 1, 62), (1, 2, 60), (1, 3, 62), (1, 4, 64), (1, 5, 64), (1, 6, 64),
  (1, 7, 62), (1, 8, 62), (1, 9, 62), (1, 10, 64), (1, 11, 67), (1, 12, 67);

-- Frere Jacques: C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4 E4 F4 G4
INSERT INTO song_notes (song_id, position, note_number) VALUES
  (2, 0, 60), (2, 1, 62), (2, 2, 64), (2, 3, 60), (2, 4, 60), (2, 5, 62), (2, 6, 64), (2, 7, 60),
  (2, 8, 64), (2, 9, 65), (2, 10, 67), (2, 11, 64), (2, 12, 65), (2, 13, 67);

-- Twinkle Twinkle: C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4
INSERT INTO song_notes (song_id, position, note_number) VALUES
  (3, 0, 60), (3, 1, 60), (3, 2, 67), (3, 3, 67), (3, 4, 69), (3, 5, 69), (3, 6, 67),
  (3, 7, 65), (3, 8, 65), (3, 9, 64), (3, 10, 64), (3, 11, 62), (3, 12, 62), (3, 13, 60);

-- Hot Cross Buns: E4 D4 C4 E4 D4 C4 C4 C4 C4 C4 D4 D4 D4 D4 E4 D4 C4
INSERT INTO song_notes (song_id, position, note_number) VALUES
  (4, 0, 64), (4, 1, 62), (4, 2, 60), (4, 3, 64), (4, 4, 62), (4, 5, 60),
  (4, 6, 60), (4, 7, 60), (4, 8, 60), (4, 9, 60),
  (4, 10, 62), (4, 11, 62), (4, 12, 62), (4, 13, 62),
  (4, 14, 64), (4, 15, 62), (4, 16, 60);

-- ML insights table
CREATE TABLE IF NOT EXISTS user_insights (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL,
  note_number INTEGER,
  related_note INTEGER,
  confidence REAL NOT NULL DEFAULT 1.0,
  detail_text TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
);

CREATE INDEX IF NOT EXISTS idx_user_insights_user_id ON user_insights(user_id);
