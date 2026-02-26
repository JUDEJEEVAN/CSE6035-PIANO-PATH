import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '../channels';
import { MistakeRepository, SessionRepository } from '@/infrastructure/database/repositories';

interface LocalStorageMistake {
  targetNote: number;
  wrongNote: number;
  timestamp: number;
}

export function setupMigrationHandlers() {
  ipcMain.handle(IPC_CHANNELS.MIGRATE_FROM_LOCALSTORAGE, async (_, localStorageData: string) => {
    try {
      const mistakeRepo = new MistakeRepository();
      const sessionRepo = new SessionRepository();

      // read the old mistake data that was saved in the browser
      const mistakeHistory: LocalStorageMistake[] = JSON.parse(localStorageData || '[]');

      if (mistakeHistory.length === 0) {
        return { success: true, migratedCount: 0 };
      }

      // create a placeholder session to attach the old mistakes to
      const sessionId = sessionRepo.create({
        start_time: mistakeHistory[mistakeHistory.length - 1].timestamp,
        level_at_start: 1,
        score_at_start: 10
      });

      // fill in the session end time so it looks like a real session
      sessionRepo.update(sessionId, {
        end_time: mistakeHistory[0].timestamp,
        level_at_end: 1,
        score_at_end: 10,
        total_notes_played: mistakeHistory.length,
        correct_notes: 0,
        wrong_notes: mistakeHistory.length
      });

      // save each mistake into the database
      mistakeHistory.forEach(mistake => {
        mistakeRepo.create({
          session_id: sessionId,
          target_note: mistake.targetNote,
          wrong_note: mistake.wrongNote,
          timestamp: mistake.timestamp,
          level: 1,
          score_at_time: 10
        });
      });

      console.log(`[Migration] Migrated ${mistakeHistory.length} mistakes to database`);
      return { success: true, migratedCount: mistakeHistory.length };
    } catch (error) {
      console.error('[Migration] Failed:', error);
      return { success: false, error: (error as Error).message };
    }
  });

  console.log('[IPC] Migration handlers registered');
}
