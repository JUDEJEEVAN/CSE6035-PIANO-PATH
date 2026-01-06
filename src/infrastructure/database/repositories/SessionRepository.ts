import Database from 'better-sqlite3';
import { databaseService } from '../DatabaseService';
import type { Session, CreateSessionDTO, UpdateSessionDTO } from '@/shared/types/database';

export class SessionRepository {
  private db: Database.Database;

  constructor() {
    this.db = databaseService.getDatabase();
  }

  create(data: CreateSessionDTO): number {
    const stmt = this.db.prepare(`
      INSERT INTO sessions (user_id, start_time, level_at_start, score_at_start)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(data.user_id, data.start_time, data.level_at_start, data.score_at_start);
    return result.lastInsertRowid as number;
  }

  findById(id: number): Session | null {
    const stmt = this.db.prepare('SELECT * FROM sessions WHERE id = ?');
    return stmt.get(id) as Session | null;
  }

  update(id: number, data: UpdateSessionDTO): void {
    const stmt = this.db.prepare(`
      UPDATE sessions
      SET end_time = ?,
          level_at_end = ?,
          score_at_end = ?,
          total_notes_played = ?,
          correct_notes = ?,
          wrong_notes = ?
      WHERE id = ?
    `);

    stmt.run(
      data.end_time,
      data.level_at_end,
      data.score_at_end,
      data.total_notes_played,
      data.correct_notes,
      data.wrong_notes,
      id
    );
  }

  getCurrentSession(userId: number): Session | null {
    const stmt = this.db.prepare('SELECT * FROM sessions WHERE user_id = ? AND end_time IS NULL ORDER BY id DESC LIMIT 1');
    return stmt.get(userId) as Session | null;
  }

  getAllSessions(userId?: number): Session[] {
    if (userId) {
      const stmt = this.db.prepare('SELECT * FROM sessions WHERE user_id = ? ORDER BY start_time DESC');
      return stmt.all(userId) as Session[];
    }
    const stmt = this.db.prepare('SELECT * FROM sessions ORDER BY start_time DESC');
    return stmt.all() as Session[];
  }
}
