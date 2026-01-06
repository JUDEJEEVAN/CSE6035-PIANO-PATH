import Database from 'better-sqlite3';
import { databaseService } from '../DatabaseService';
import type { LevelProgression, CreateLevelProgressionDTO } from '@/shared/types/database';

export class LevelRepository {
  private db: Database.Database;

  constructor() {
    this.db = databaseService.getDatabase();
  }

  create(data: CreateLevelProgressionDTO): number {
    const stmt = this.db.prepare(`
      INSERT INTO level_progression
        (session_id, from_level, to_level, score_at_transition, timestamp,
         notes_played_in_level, mistakes_in_level)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      data.session_id,
      data.from_level,
      data.to_level,
      data.score_at_transition,
      data.timestamp,
      data.notes_played_in_level,
      data.mistakes_in_level
    );
    return result.lastInsertRowid as number;
  }

  getBySessionId(sessionId: number): LevelProgression[] {
    const stmt = this.db.prepare('SELECT * FROM level_progression WHERE session_id = ? ORDER BY timestamp DESC');
    return stmt.all(sessionId) as LevelProgression[];
  }

  getAll(): LevelProgression[] {
    const stmt = this.db.prepare('SELECT * FROM level_progression ORDER BY timestamp DESC');
    return stmt.all() as LevelProgression[];
  }
}
