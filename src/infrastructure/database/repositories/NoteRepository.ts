import Database from 'better-sqlite3';
import { databaseService } from '../DatabaseService';
import type { NotePlayed, CreateNotePlayedDTO } from '@/shared/types/database';

export class NoteRepository {
  private db: Database.Database;

  constructor() {
    this.db = databaseService.getDatabase();
  }

  create(data: CreateNotePlayedDTO): number {
    const stmt = this.db.prepare(`
      INSERT INTO notes_played
        (session_id, note_number, velocity, timestamp, was_target, was_correct, time_to_press, level)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      data.session_id,
      data.note_number,
      data.velocity,
      data.timestamp,
      data.was_target ? 1 : 0,
      data.was_correct ? 1 : 0,
      data.time_to_press,
      data.level
    );
    return result.lastInsertRowid as number;
  }

  getBySessionId(sessionId: number): NotePlayed[] {
    const stmt = this.db.prepare('SELECT * FROM notes_played WHERE session_id = ? ORDER BY timestamp DESC');
    return stmt.all(sessionId) as NotePlayed[];
  }

  getVelocityDistribution(noteNumber?: number): Array<{ velocity_range: string; count: number }> {
    let sql = `
      SELECT
        CASE
          WHEN velocity BETWEEN 0 AND 31 THEN '0-31'
          WHEN velocity BETWEEN 32 AND 63 THEN '32-63'
          WHEN velocity BETWEEN 64 AND 95 THEN '64-95'
          ELSE '96-127'
        END as velocity_range,
        COUNT(*) as count
      FROM notes_played
    `;

    if (noteNumber !== undefined) {
      sql += ' WHERE note_number = ?';
    }

    sql += ' GROUP BY velocity_range';

    const stmt = this.db.prepare(sql);
    return (noteNumber !== undefined ? stmt.all(noteNumber) : stmt.all()) as Array<{ velocity_range: string; count: number }>;
  }
}
