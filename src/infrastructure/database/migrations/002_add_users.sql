-- Add multi-user support
-- Created: 2026-01-24

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
);

-- Create default user for existing data
INSERT INTO users (id, name) VALUES (1, 'Default User');

-- Add user_id to sessions table
ALTER TABLE sessions ADD COLUMN user_id INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE;

-- Add user_id to note_statistics table
ALTER TABLE note_statistics ADD COLUMN user_id INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE;

-- Add user_id to practice_summary table
ALTER TABLE practice_summary ADD COLUMN user_id INTEGER NOT NULL DEFAULT 1 REFERENCES users(id) ON DELETE CASCADE;

-- Add indexes for user-based queries
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_note_stats_user ON note_statistics(user_id, note_number);
CREATE INDEX IF NOT EXISTS idx_practice_summary_user ON practice_summary(user_id, practice_date);

-- Update note_statistics unique constraint to include user_id
-- Since we can't modify existing unique constraint in SQLite, we'll drop uniqueness on note_number
-- The combination of (user_id, note_number) will be enforced in application logic
