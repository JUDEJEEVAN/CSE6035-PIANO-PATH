ALTER TABLE song_notes ADD COLUMN duration_beats REAL NOT NULL DEFAULT 1.0;

UPDATE song_notes SET duration_beats = 2.0 WHERE song_id = 1 AND position IN (6, 9, 12);

UPDATE song_notes SET duration_beats = 2.0 WHERE song_id = 2 AND position IN (10, 13);

UPDATE song_notes SET duration_beats = 2.0 WHERE song_id = 3 AND position IN (6, 13);

UPDATE song_notes SET duration_beats = 2.0 WHERE song_id = 4 AND position IN (2, 5, 16);
UPDATE song_notes SET duration_beats = 0.5 WHERE song_id = 4 AND position IN (6, 7, 8, 9, 10, 11, 12, 13);
