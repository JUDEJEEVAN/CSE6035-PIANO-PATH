import Database from 'better-sqlite3';
import { databaseService } from '../DatabaseService';
import type { Mistake, CreateMistakeDTO } from '@/shared/types/database';

export class MistakeRepository {
  private db: Database.Database;

  constructor() {
    this.db = databaseService.getDatabase();
  }

  create(data: CreateMistakeDTO): number {
    const stmt = this.db.prepare(`
      INSERT INTO mistakes (session_id, target_note, wrong_note, timestamp, level, score_at_time)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      data.session_id,
      data.target_note,
      data.wrong_note,
      data.timestamp,
      data.level,
      data.score_at_time
    );
    return result.lastInsertRowid as number;
  }

  getBySessionId(sessionId: number): Mistake[] {
    const stmt = this.db.prepare('SELECT * FROM mistakes WHERE session_id = ? ORDER BY timestamp DESC');
    return stmt.all(sessionId) as Mistake[];
  }

  getMostConfusedNotes(userId: number, limit: number = 10): Array<{ target_note: number; count: number }> {
    const stmt = this.db.prepare(`
      SELECT m.target_note, COUNT(*) as count
      FROM mistakes m
      JOIN sessions s ON m.session_id = s.id
      WHERE s.user_id = ?
      GROUP BY m.target_note
      ORDER BY count DESC
      LIMIT ?
    `);
    return stmt.all(userId, limit) as Array<{ target_note: number; count: number }>;
  }

  getRecentMistakesByNote(userId: number, noteNumber: number, limit: number = 100): Mistake[] {
    const stmt = this.db.prepare(`
      SELECT m.* FROM mistakes m
      JOIN sessions s ON m.session_id = s.id
      WHERE s.user_id = ? AND m.target_note = ?
      ORDER BY m.timestamp DESC
      LIMIT ?
    `);
    return stmt.all(userId, noteNumber, limit) as Mistake[];
  }

  getAllMistakeCounts(userId: number): Record<number, number> {
    const stmt = this.db.prepare(`
      SELECT m.target_note, COUNT(*) as count
      FROM mistakes m
      JOIN sessions s ON m.session_id = s.id
      WHERE s.user_id = ?
      GROUP BY m.target_note
    `);
    const results = stmt.all(userId) as Array<{ target_note: number; count: number }>;

    const counts: Record<number, number> = {};
    results.forEach(r => {
      counts[r.target_note] = r.count;
    });
    return counts;
  }
}
