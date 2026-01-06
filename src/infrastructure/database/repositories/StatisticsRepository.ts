import Database from 'better-sqlite3';
import { databaseService } from '../DatabaseService';
import type { NoteStatistic, UpdateNoteStatisticDTO } from '@/shared/types/database';

export class StatisticsRepository {
  private db: Database.Database;

  constructor() {
    this.db = databaseService.getDatabase();
  }

  upsert(noteNumber: number, data: UpdateNoteStatisticDTO): void {
    const existing = this.findByNoteNumber(noteNumber);

    if (existing) {
      this.update(noteNumber, data);
    } else {
      this.create(noteNumber, data);
    }
  }

  private create(noteNumber: number, data: UpdateNoteStatisticDTO): void {
    const stmt = this.db.prepare(`
      INSERT INTO note_statistics
        (note_number, total_attempts, correct_attempts, wrong_attempts,
         total_mistakes_as_target, total_played_when_wrong, average_velocity,
         fastest_time, slowest_time, average_time, last_practiced)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      noteNumber,
      data.total_attempts || 0,
      data.correct_attempts || 0,
      data.wrong_attempts || 0,
      data.total_mistakes_as_target || 0,
      data.total_played_when_wrong || 0,
      data.average_velocity,
      data.fastest_time,
      data.slowest_time,
      data.average_time,
      data.last_practiced
    );
  }

  private update(noteNumber: number, data: UpdateNoteStatisticDTO): void {
    const stmt = this.db.prepare(`
      UPDATE note_statistics
      SET total_attempts = ?,
          correct_attempts = ?,
          wrong_attempts = ?,
          total_mistakes_as_target = ?,
          total_played_when_wrong = ?,
          average_velocity = ?,
          fastest_time = ?,
          slowest_time = ?,
          average_time = ?,
          last_practiced = ?,
          updated_at = ?
      WHERE note_number = ?
    `);

    stmt.run(
      data.total_attempts,
      data.correct_attempts,
      data.wrong_attempts,
      data.total_mistakes_as_target,
      data.total_played_when_wrong,
      data.average_velocity,
      data.fastest_time,
      data.slowest_time,
      data.average_time,
      data.last_practiced,
      Date.now(),
      noteNumber
    );
  }

  findByNoteNumber(noteNumber: number): NoteStatistic | null {
    const stmt = this.db.prepare('SELECT * FROM note_statistics WHERE note_number = ?');
    return stmt.get(noteNumber) as NoteStatistic | null;
  }

  getAll(): NoteStatistic[] {
    const stmt = this.db.prepare('SELECT * FROM note_statistics ORDER BY note_number');
    return stmt.all() as NoteStatistic[];
  }

  getAllForUser(userId: number): NoteStatistic[] {
    const stmt = this.db.prepare(`
      SELECT
        np.note_number,
        np.note_number as id,
        COUNT(*) as total_attempts,
        SUM(CASE WHEN np.was_correct = 1 THEN 1 ELSE 0 END) as correct_attempts,
        SUM(CASE WHEN np.was_correct = 0 THEN 1 ELSE 0 END) as wrong_attempts,
        COALESCE(mt.mistakes_as_target, 0) as total_mistakes_as_target,
        COALESCE(mw.played_when_wrong, 0) as total_played_when_wrong,
        AVG(CAST(np.velocity AS REAL)) as average_velocity,
        MIN(CASE WHEN np.time_to_press > 0 THEN np.time_to_press END) as fastest_time,
        MAX(np.time_to_press) as slowest_time,
        AVG(CASE WHEN np.time_to_press > 0 THEN CAST(np.time_to_press AS REAL) END) as average_time,
        MAX(np.timestamp) as last_practiced,
        MAX(np.timestamp) as updated_at
      FROM notes_played np
      JOIN sessions s ON np.session_id = s.id
      LEFT JOIN (
        SELECT m.target_note, COUNT(*) as mistakes_as_target
        FROM mistakes m
        JOIN sessions s2 ON m.session_id = s2.id
        WHERE s2.user_id = ?
        GROUP BY m.target_note
      ) mt ON mt.target_note = np.note_number
      LEFT JOIN (
        SELECT m.wrong_note, COUNT(*) as played_when_wrong
        FROM mistakes m
        JOIN sessions s3 ON m.session_id = s3.id
        WHERE s3.user_id = ?
        GROUP BY m.wrong_note
      ) mw ON mw.wrong_note = np.note_number
      WHERE s.user_id = ?
      GROUP BY np.note_number
      ORDER BY np.note_number
    `);
    return stmt.all(userId, userId, userId) as NoteStatistic[];
  }

  getWeakestNotes(limit: number = 10): NoteStatistic[] {
    const stmt = this.db.prepare(`
      SELECT * FROM note_statistics
      WHERE total_attempts > 0
      ORDER BY (CAST(correct_attempts AS REAL) / total_attempts) ASC
      LIMIT ?
    `);
    return stmt.all(limit) as NoteStatistic[];
  }
}
