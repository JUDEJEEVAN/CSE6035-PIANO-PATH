import type {
  User,
  CreateUserDTO,
  UpdateUserDTO,
  Session,
  CreateSessionDTO,
  UpdateSessionDTO,
  Mistake,
  CreateMistakeDTO,
  NotePlayed,
  CreateNotePlayedDTO,
  NoteStatistic,
  UpdateNoteStatisticDTO,
  Song,
  SongNote,
  UserInsight
} from '@/shared/types/database';

/**
 * Client-side database service that communicates with main process via IPC
 */
export class DatabaseClient {
  private static instance: DatabaseClient;
  private currentSessionId: number | null = null;
  private currentUserId: number | null = null;

  private constructor() {}

  static getInstance(): DatabaseClient {
    if (!DatabaseClient.instance) {
      DatabaseClient.instance = new DatabaseClient();
    }
    return DatabaseClient.instance;
  }

  // User Management
  async createUser(name: string): Promise<number> {
    const userId = await window.electronAPI.database.createUser({ name });
    console.log('[DatabaseClient] User created:', userId, name);
    return userId;
  }

  async getAllUsers(): Promise<User[]> {
    return window.electronAPI.database.getAllUsers();
  }

  async getUserById(id: number): Promise<User | null> {
    return window.electronAPI.database.getUserById(id);
  }

  async updateUser(id: number, name: string): Promise<void> {
    await window.electronAPI.database.updateUser(id, { name });
    console.log('[DatabaseClient] User updated:', id, name);
  }

  async deleteUser(id: number): Promise<void> {
    await window.electronAPI.database.deleteUser(id);
    console.log('[DatabaseClient] User deleted:', id);
  }

  setCurrentUser(userId: number): void {
    this.currentUserId = userId;
    localStorage.setItem('currentUserId', userId.toString());
    console.log('[DatabaseClient] Current user set:', userId);
  }

  getCurrentUserId(): number | null {
    if (!this.currentUserId) {
      const stored = localStorage.getItem('currentUserId');
      if (stored) {
        this.currentUserId = parseInt(stored, 10);
      }
    }
    return this.currentUserId;
  }

  clearCurrentUser(): void {
    this.currentUserId = null;
    localStorage.removeItem('currentUserId');
    console.log('[DatabaseClient] Current user cleared');
  }

  // Session Management
  async startSession(level: number, score: number): Promise<number> {
    const userId = this.getCurrentUserId();
    if (!userId) {
      throw new Error('No user selected. Please select a user first.');
    }

    const sessionId = await window.electronAPI.database.startSession({
      user_id: userId,
      start_time: Date.now(),
      level_at_start: level,
      score_at_start: score
    });
    this.currentSessionId = sessionId;
    console.log('[DatabaseClient] Session started:', sessionId, 'for user:', userId);
    return sessionId;
  }

  async endSession(level: number, score: number, stats: {
    totalNotes: number;
    correctNotes: number;
    wrongNotes: number;
  }): Promise<void> {
    if (!this.currentSessionId) {
      console.warn('[DatabaseClient] No active session to end');
      return;
    }

    await window.electronAPI.database.endSession(this.currentSessionId, {
      end_time: Date.now(),
      level_at_end: level,
      score_at_end: score,
      total_notes_played: stats.totalNotes,
      correct_notes: stats.correctNotes,
      wrong_notes: stats.wrongNotes
    });

    console.log('[DatabaseClient] Session ended:', this.currentSessionId);
    this.currentSessionId = null;
  }

  getCurrentSessionId(): number | null {
    return this.currentSessionId;
  }

  async loadCurrentSession(): Promise<void> {
    const userId = this.getCurrentUserId();
    if (!userId) {
      return;
    }

    const session = await window.electronAPI.database.getCurrentSession(userId);
    if (session) {
      this.currentSessionId = session.id;
      console.log('[DatabaseClient] Loaded existing session:', session.id);
    }
  }

  // Mistake Tracking
  async logMistake(targetNote: number, wrongNote: number, level: number, score: number): Promise<void> {
    if (!this.currentSessionId) {
      console.warn('[DatabaseClient] Cannot log mistake: no active session');
      return;
    }

    await window.electronAPI.database.createMistake({
      session_id: this.currentSessionId,
      target_note: targetNote,
      wrong_note: wrongNote,
      timestamp: Date.now(),
      level,
      score_at_time: score
    });
  }

  async getMostConfusedNotes(limit: number = 6): Promise<Array<{ target_note: number; count: number }>> {
    const userId = this.getCurrentUserId();
    if (!userId) {
      return [];
    }
    return window.electronAPI.database.getMostConfusedNotes(userId, limit);
  }

  async getAllMistakeCounts(): Promise<Record<number, number>> {
    const userId = this.getCurrentUserId();
    if (!userId) {
      return {};
    }
    return window.electronAPI.database.getAllMistakeCounts(userId);
  }

  // Note Tracking
  async logNotePlayed(
    noteNumber: number,
    velocity: number,
    wasTarget: boolean,
    wasCorrect: boolean,
    timeToPress: number | null,
    level: number
  ): Promise<void> {
    if (!this.currentSessionId) {
      console.warn('[DatabaseClient] Cannot log note: no active session');
      return;
    }

    await window.electronAPI.database.createNote({
      session_id: this.currentSessionId,
      note_number: noteNumber,
      velocity,
      timestamp: Date.now(),
      was_target: wasTarget,
      was_correct: wasCorrect,
      time_to_press: timeToPress,
      level
    });
  }

  // Statistics
  async getWeakestNotes(limit: number = 10): Promise<NoteStatistic[]> {
    return window.electronAPI.database.getWeakestNotes(limit);
  }

  async getAllStatistics(): Promise<NoteStatistic[]> {
    const userId = this.getCurrentUserId();
    if (!userId) {
      return [];
    }
    return window.electronAPI.database.getAllStatistics(userId);
  }

  // Songs
  async getAllSongs(): Promise<Song[]> {
    return window.electronAPI.database.getAllSongs();
  }

  async getSongNotes(songId: number): Promise<SongNote[]> {
    return window.electronAPI.database.getSongNotes(songId);
  }

  // Insights
  async getLatestInsights(userId: number, limit: number): Promise<UserInsight[]> {
    return window.electronAPI.database.getLatestInsights(userId, limit);
  }

  async analyzeInsights(userId: number): Promise<UserInsight[]> {
    return window.electronAPI.database.analyzeInsights(userId);
  }

  // Migration
  async migrateFromLocalStorage(localStorageData: string): Promise<{ success: boolean; migratedCount?: number; error?: string }> {
    return window.electronAPI.database.migrateFromLocalStorage(localStorageData);
  }
}

export const databaseClient = DatabaseClient.getInstance();
