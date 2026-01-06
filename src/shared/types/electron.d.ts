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
} from './database';

export interface ElectronAPI {
  database: {
    // Users
    createUser: (data: CreateUserDTO) => Promise<number>;
    getAllUsers: () => Promise<User[]>;
    getUserById: (id: number) => Promise<User | null>;
    updateUser: (id: number, data: UpdateUserDTO) => Promise<boolean>;
    deleteUser: (id: number) => Promise<boolean>;

    // Sessions
    startSession: (data: CreateSessionDTO) => Promise<number>;
    endSession: (sessionId: number, data: UpdateSessionDTO) => Promise<boolean>;
    getCurrentSession: (userId: number) => Promise<Session | null>;
    getAllSessions: (userId?: number) => Promise<Session[]>;

    // Mistakes
    createMistake: (data: CreateMistakeDTO) => Promise<number>;
    getMistakesBySession: (sessionId: number) => Promise<Mistake[]>;
    getMostConfusedNotes: (userId: number, limit: number) => Promise<Array<{ target_note: number; count: number }>>;
    getAllMistakeCounts: (userId: number) => Promise<Record<number, number>>;

    // Notes
    createNote: (data: CreateNotePlayedDTO) => Promise<number>;
    getNotesBySession: (sessionId: number) => Promise<NotePlayed[]>;

    // Statistics
    updateStatistics: (noteNumber: number, data: UpdateNoteStatisticDTO) => Promise<boolean>;
    getStatisticsByNote: (noteNumber: number) => Promise<NoteStatistic | null>;
    getAllStatistics: (userId: number) => Promise<NoteStatistic[]>;
    getWeakestNotes: (limit: number) => Promise<NoteStatistic[]>;

    // Songs
    getAllSongs: () => Promise<Song[]>;
    getSongNotes: (songId: number) => Promise<SongNote[]>;

    // Insights
    getLatestInsights: (userId: number, limit: number) => Promise<UserInsight[]>;
    analyzeInsights: (userId: number) => Promise<UserInsight[]>;

    // Migration
    migrateFromLocalStorage: (localStorageData: string) => Promise<{ success: boolean; migratedCount?: number; error?: string }>;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
