import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '../channels';
import {
  UserRepository,
  SessionRepository,
  MistakeRepository,
  NoteRepository,
  StatisticsRepository,
  SongRepository,
  InsightRepository
} from '@/infrastructure/database/repositories';

export function setupDatabaseHandlers() {
  const userRepo = new UserRepository();
  const sessionRepo = new SessionRepository();
  const mistakeRepo = new MistakeRepository();
  const noteRepo = new NoteRepository();
  const statsRepo = new StatisticsRepository();
  const songRepo = new SongRepository();
  const insightRepo = new InsightRepository();

  // User handlers
  ipcMain.handle(IPC_CHANNELS.USER_CREATE, async (_, data) => {
    return userRepo.create(data);
  });

  ipcMain.handle(IPC_CHANNELS.USER_GET_ALL, async () => {
    return userRepo.getAll();
  });

  ipcMain.handle(IPC_CHANNELS.USER_GET_BY_ID, async (_, id) => {
    return userRepo.findById(id);
  });

  ipcMain.handle(IPC_CHANNELS.USER_UPDATE, async (_, id, data) => {
    userRepo.update(id, data);
    return true;
  });

  ipcMain.handle(IPC_CHANNELS.USER_DELETE, async (_, id) => {
    userRepo.delete(id);
    return true;
  });

  // Session handlers
  ipcMain.handle(IPC_CHANNELS.SESSION_START, async (_, data) => {
    return sessionRepo.create(data);
  });

  ipcMain.handle(IPC_CHANNELS.SESSION_END, async (_, sessionId, data) => {
    sessionRepo.update(sessionId, data);
    return true;
  });

  ipcMain.handle(IPC_CHANNELS.SESSION_GET_CURRENT, async (_, userId) => {
    return sessionRepo.getCurrentSession(userId);
  });

  ipcMain.handle(IPC_CHANNELS.SESSION_GET_ALL, async (_, userId) => {
    return sessionRepo.getAllSessions(userId);
  });

  // Mistake handlers
  ipcMain.handle(IPC_CHANNELS.MISTAKE_CREATE, async (_, data) => {
    return mistakeRepo.create(data);
  });

  ipcMain.handle(IPC_CHANNELS.MISTAKE_GET_BY_SESSION, async (_, sessionId) => {
    return mistakeRepo.getBySessionId(sessionId);
  });

  ipcMain.handle(IPC_CHANNELS.MISTAKE_GET_MOST_CONFUSED, async (_, userId, limit) => {
    return mistakeRepo.getMostConfusedNotes(userId, limit);
  });

  ipcMain.handle(IPC_CHANNELS.MISTAKE_GET_ALL_COUNTS, async (_, userId) => {
    return mistakeRepo.getAllMistakeCounts(userId);
  });

  // Note handlers
  ipcMain.handle(IPC_CHANNELS.NOTE_CREATE, async (_, data) => {
    return noteRepo.create(data);
  });

  ipcMain.handle(IPC_CHANNELS.NOTE_GET_BY_SESSION, async (_, sessionId) => {
    return noteRepo.getBySessionId(sessionId);
  });

  // Statistics handlers
  ipcMain.handle(IPC_CHANNELS.STATS_UPDATE, async (_, noteNumber, data) => {
    statsRepo.upsert(noteNumber, data);
    return true;
  });

  ipcMain.handle(IPC_CHANNELS.STATS_GET_BY_NOTE, async (_, noteNumber) => {
    return statsRepo.findByNoteNumber(noteNumber);
  });

  ipcMain.handle(IPC_CHANNELS.STATS_GET_ALL, async (_, userId) => {
    return statsRepo.getAllForUser(userId);
  });

  ipcMain.handle(IPC_CHANNELS.STATS_GET_WEAKEST, async (_, limit) => {
    return statsRepo.getWeakestNotes(limit);
  });

  // Song handlers
  ipcMain.handle(IPC_CHANNELS.SONG_GET_ALL, async () => {
    return songRepo.getAllSongs();
  });

  ipcMain.handle(IPC_CHANNELS.SONG_GET_NOTES, async (_, songId) => {
    return songRepo.getSongNotes(songId);
  });

  // Insight handlers
  ipcMain.handle(IPC_CHANNELS.INSIGHT_GET_LATEST, async (_, userId, limit) => {
    return insightRepo.getLatestInsights(userId, limit);
  });

  ipcMain.handle(IPC_CHANNELS.INSIGHT_ANALYZE, async (_, userId) => {
    return insightRepo.analyzeAndSave(userId);
  });

  console.log('[IPC] Database handlers registered');
}
