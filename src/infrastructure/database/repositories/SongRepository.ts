import Database from 'better-sqlite3';
import { databaseService } from '../DatabaseService';
import type { Song, SongNote } from '@/shared/types/database';

export class SongRepository {
  private db: Database.Database;

  constructor() {
    this.db = databaseService.getDatabase();
  }

  getAllSongs(): Song[] {
    const stmt = this.db.prepare('SELECT * FROM songs ORDER BY id');
    return stmt.all() as Song[];
  }

  getSongNotes(songId: number): SongNote[] {
    const stmt = this.db.prepare(
      'SELECT * FROM song_notes WHERE song_id = ? ORDER BY position'
    );
    return stmt.all(songId) as SongNote[];
  }
}
