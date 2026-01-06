-- Initial database schema for Piano Path user statistics tracking
-- Created: 2026-01-22

-- Practice sessions table
CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    start_time INTEGER NOT NULL,
    end_time INTEGER,
    level_at_start INTEGER NOT NULL,
    level_at_end INTEGER,
    score_at_start INTEGER NOT NULL DEFAULT 10,
    score_at_end INTEGER,
    total_notes_played INTEGER DEFAULT 0,
    correct_notes INTEGER DEFAULT 0,
    wrong_notes INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
);

-- Mistakes table (replaces localStorage mistakeHistory)
CREATE TABLE IF NOT EXISTS mistakes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    target_note INTEGER NOT NULL,
    wrong_note INTEGER NOT NULL,
    timestamp INTEGER NOT NULL,
    level INTEGER NOT NULL,
    score_at_time INTEGER,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- All notes played table
CREATE TABLE IF NOT EXISTS notes_played (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    note_number INTEGER NOT NULL,
    velocity INTEGER NOT NULL,
    timestamp INTEGER NOT NULL,
    was_target INTEGER NOT NULL,
    was_correct INTEGER NOT NULL,
    time_to_press INTEGER,
    level INTEGER NOT NULL,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- Note-specific statistics (aggregated data)
CREATE TABLE IF NOT EXISTS note_statistics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    note_number INTEGER NOT NULL UNIQUE,
    total_attempts INTEGER DEFAULT 0,
    correct_attempts INTEGER DEFAULT 0,
    wrong_attempts INTEGER DEFAULT 0,
    total_mistakes_as_target INTEGER DEFAULT 0,
    total_played_when_wrong INTEGER DEFAULT 0,
    average_velocity REAL,
    fastest_time INTEGER,
    slowest_time INTEGER,
    average_time REAL,
    last_practiced INTEGER,
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
);

-- Level progression history
CREATE TABLE IF NOT EXISTS level_progression (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    from_level INTEGER NOT NULL,
    to_level INTEGER NOT NULL,
    score_at_transition INTEGER NOT NULL,
    timestamp INTEGER NOT NULL,
    notes_played_in_level INTEGER DEFAULT 0,
    mistakes_in_level INTEGER DEFAULT 0,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- Practice summary (daily aggregates for analytics)
CREATE TABLE IF NOT EXISTS practice_summary (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    practice_date TEXT NOT NULL UNIQUE,
    total_sessions INTEGER DEFAULT 0,
    total_practice_time INTEGER DEFAULT 0,
    total_notes_played INTEGER DEFAULT 0,
    total_correct INTEGER DEFAULT 0,
    total_mistakes INTEGER DEFAULT 0,
    highest_level_reached INTEGER DEFAULT 1,
    highest_score INTEGER DEFAULT 0,
    accuracy_percentage REAL,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
);

-- Velocity distribution tracking
CREATE TABLE IF NOT EXISTS velocity_distribution (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    note_number INTEGER NOT NULL,
    velocity_range TEXT NOT NULL,
    count INTEGER DEFAULT 0,
    session_id INTEGER,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- Indexes for query performance

-- Session queries
CREATE INDEX IF NOT EXISTS idx_sessions_start_time ON sessions(start_time);
CREATE INDEX IF NOT EXISTS idx_sessions_level ON sessions(level_at_start, level_at_end);

-- Mistake queries (critical for Level 6 adaptive logic)
CREATE INDEX IF NOT EXISTS idx_mistakes_session ON mistakes(session_id);
CREATE INDEX IF NOT EXISTS idx_mistakes_target_note ON mistakes(target_note);
CREATE INDEX IF NOT EXISTS idx_mistakes_timestamp ON mistakes(timestamp);

-- Notes played queries
CREATE INDEX IF NOT EXISTS idx_notes_session ON notes_played(session_id);
CREATE INDEX IF NOT EXISTS idx_notes_number ON notes_played(note_number);
CREATE INDEX IF NOT EXISTS idx_notes_timestamp ON notes_played(timestamp);
CREATE INDEX IF NOT EXISTS idx_notes_correct ON notes_played(was_correct);

-- Note statistics queries
CREATE INDEX IF NOT EXISTS idx_note_stats_note ON note_statistics(note_number);

-- Level progression queries
CREATE INDEX IF NOT EXISTS idx_level_progression_session ON level_progression(session_id);

-- Practice summary queries
CREATE INDEX IF NOT EXISTS idx_practice_summary_date ON practice_summary(practice_date);

-- Velocity distribution queries
CREATE INDEX IF NOT EXISTS idx_velocity_note ON velocity_distribution(note_number);
