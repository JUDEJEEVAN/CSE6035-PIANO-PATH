import Database from 'better-sqlite3';
import { databaseService } from '../DatabaseService';
import type { UserInsight } from '@/shared/types/database';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function noteName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[midi % 12]}${octave}`;
}

export class InsightRepository {
  private db: Database.Database;

  constructor() {
    this.db = databaseService.getDatabase();
  }

  upsertInsight(userId: number, type: string, noteNumber: number | null, relatedNote: number | null, confidence: number, detail: string): void {
    this.db.prepare(`
      INSERT INTO user_insights (user_id, insight_type, note_number, related_note, confidence, detail_text, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(userId, type, noteNumber, relatedNote, confidence, detail, Date.now());
  }

  getLatestInsights(userId: number, limit: number): UserInsight[] {
    return this.db.prepare(`
      SELECT * FROM user_insights WHERE user_id = ? ORDER BY created_at DESC LIMIT ?
    `).all(userId, limit) as UserInsight[];
  }

  clearOldInsights(userId: number): void {
    this.db.prepare('DELETE FROM user_insights WHERE user_id = ?').run(userId);
  }

  analyzeAndSave(userId: number): UserInsight[] {
    this.clearOldInsights(userId);

    const results: Array<{ type: string; noteNumber: number | null; relatedNote: number | null; confidence: number; detail: string }> = [];

    // find notes where the user keeps pressing the key right next to the correct one
    const semitone = this.db.prepare(`
      SELECT m.target_note, m.wrong_note, COUNT(*) as count
      FROM mistakes m
      JOIN sessions s ON m.session_id = s.id
      WHERE s.user_id = ? AND ABS(CAST(m.wrong_note AS INTEGER) - CAST(m.target_note AS INTEGER)) = 1
      GROUP BY m.target_note, m.wrong_note
      HAVING count >= 3
      ORDER BY count DESC
      LIMIT 3
    `).all(userId) as Array<{ target_note: number; wrong_note: number; count: number }>;

    for (const row of semitone) {
      results.push({
        type: 'semitone_confusion',
        noteNumber: row.target_note,
        relatedNote: row.wrong_note,
        confidence: Math.min(row.count / 10, 1),
        detail: `You often play ${noteName(row.wrong_note)} when targeting ${noteName(row.target_note)} — they're next to each other (${row.count} times)`
      });
    }

    // find notes the user is still getting wrong a lot even after many tries
    const struggling = this.db.prepare(`
      SELECT
        correct.note_number,
        COALESCE(correct.correct_count, 0) as correct_count,
        COALESCE(wrong.wrong_count, 0) as wrong_count,
        COALESCE(correct.correct_count, 0) + COALESCE(wrong.wrong_count, 0) as total
      FROM (
        SELECT np.note_number, COUNT(*) as correct_count
        FROM notes_played np
        JOIN sessions s ON np.session_id = s.id
        WHERE s.user_id = ? AND np.was_target = 1
        GROUP BY np.note_number
      ) correct
      LEFT JOIN (
        SELECT m.target_note as note_number, COUNT(*) as wrong_count
        FROM mistakes m
        JOIN sessions s ON m.session_id = s.id
        WHERE s.user_id = ?
        GROUP BY m.target_note
      ) wrong ON wrong.note_number = correct.note_number
      WHERE
        (COALESCE(correct.correct_count, 0) + COALESCE(wrong.wrong_count, 0)) >= 5
        AND (CAST(COALESCE(wrong.wrong_count, 0) AS REAL) /
             (COALESCE(correct.correct_count, 0) + COALESCE(wrong.wrong_count, 0))) > 0.4
      ORDER BY (CAST(COALESCE(wrong.wrong_count, 0) AS REAL) /
                (COALESCE(correct.correct_count, 0) + COALESCE(wrong.wrong_count, 0))) DESC
      LIMIT 3
    `).all(userId, userId) as Array<{ note_number: number; correct_count: number; wrong_count: number; total: number }>;

    for (const row of struggling) {
      const accuracy = Math.round((row.correct_count / row.total) * 100);
      results.push({
        type: 'struggling_note',
        noteNumber: row.note_number,
        relatedNote: null,
        confidence: row.wrong_count / row.total,
        detail: `${noteName(row.note_number)} only ${accuracy}% accuracy after ${row.total} attempts`
      });
    }

    // find notes where the user takes noticeably longer to respond than usual
    const avgRow = this.db.prepare(`
      SELECT AVG(CAST(time_to_press AS REAL)) as avg_time
      FROM notes_played np
      JOIN sessions s ON np.session_id = s.id
      WHERE s.user_id = ? AND np.was_target = 1 AND np.time_to_press > 0 AND np.time_to_press < 10000
    `).get(userId) as { avg_time: number | null };

    const overallAvg = avgRow?.avg_time;

    if (overallAvg && overallAvg > 0) {
      const slow = this.db.prepare(`
        SELECT np.note_number, AVG(CAST(np.time_to_press AS REAL)) as avg_time, COUNT(*) as cnt
        FROM notes_played np
        JOIN sessions s ON np.session_id = s.id
        WHERE s.user_id = ? AND np.was_target = 1 AND np.time_to_press > 0 AND np.time_to_press < 10000
        GROUP BY np.note_number
        HAVING cnt >= 3 AND avg_time > ?
        ORDER BY avg_time DESC
        LIMIT 2
      `).all(userId, overallAvg * 1.8) as Array<{ note_number: number; avg_time: number; cnt: number }>;

      for (const row of slow) {
        results.push({
          type: 'slow_note',
          noteNumber: row.note_number,
          relatedNote: null,
          confidence: Math.min(row.avg_time / (overallAvg * 3), 1),
          detail: `You hesitate on ${noteName(row.note_number)} — average ${(row.avg_time / 1000).toFixed(1)}s vs your usual ${(overallAvg / 1000).toFixed(1)}s`
        });
      }
    }

    // check if the user plays worse toward the end of their sessions over time
    const allNotes = this.db.prepare(`
      SELECT np.was_correct, np.timestamp
      FROM notes_played np
      JOIN sessions s ON np.session_id = s.id
      WHERE s.user_id = ? AND np.was_target = 1
      ORDER BY np.timestamp ASC
    `).all(userId) as Array<{ was_correct: number; timestamp: number }>;

    if (allNotes.length >= 30) {
      const third = Math.floor(allNotes.length / 3);
      const firstThird = allNotes.slice(0, third);
      const lastThird = allNotes.slice(allNotes.length - third);

      const firstAcc = firstThird.filter(n => n.was_correct === 1).length / firstThird.length;
      const lastAcc = lastThird.filter(n => n.was_correct === 1).length / lastThird.length;

      if (firstAcc - lastAcc > 0.15) {
        results.push({
          type: 'fatigue',
          noteNumber: null,
          relatedNote: null,
          confidence: Math.min((firstAcc - lastAcc) * 3, 1),
          detail: `Your accuracy drops late in sessions (${Math.round(firstAcc * 100)}% → ${Math.round(lastAcc * 100)}%) — try shorter practices`
        });
      }
    }

    for (const r of results) {
      this.upsertInsight(userId, r.type, r.noteNumber, r.relatedNote, r.confidence, r.detail);
    }

    return this.getLatestInsights(userId, 10);
  }
}
