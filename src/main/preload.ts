import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from './ipc/channels';

// Expose safe IPC API to renderer
contextBridge.exposeInMainWorld('electronAPI', {
  database: {
    // Users
    createUser: (data: any) => ipcRenderer.invoke(IPC_CHANNELS.USER_CREATE, data),
    getAllUsers: () => ipcRenderer.invoke(IPC_CHANNELS.USER_GET_ALL),
    getUserById: (id: number) => ipcRenderer.invoke(IPC_CHANNELS.USER_GET_BY_ID, id),
    updateUser: (id: number, data: any) => ipcRenderer.invoke(IPC_CHANNELS.USER_UPDATE, id, data),
    deleteUser: (id: number) => ipcRenderer.invoke(IPC_CHANNELS.USER_DELETE, id),

    // Sessions
    startSession: (data: any) => ipcRenderer.invoke(IPC_CHANNELS.SESSION_START, data),
    endSession: (sessionId: number, data: any) => ipcRenderer.invoke(IPC_CHANNELS.SESSION_END, sessionId, data),
    getCurrentSession: (userId: number) => ipcRenderer.invoke(IPC_CHANNELS.SESSION_GET_CURRENT, userId),
    getAllSessions: (userId?: number) => ipcRenderer.invoke(IPC_CHANNELS.SESSION_GET_ALL, userId),

    // Mistakes
    createMistake: (data: any) => ipcRenderer.invoke(IPC_CHANNELS.MISTAKE_CREATE, data),
    getMistakesBySession: (sessionId: number) => ipcRenderer.invoke(IPC_CHANNELS.MISTAKE_GET_BY_SESSION, sessionId),
    getMostConfusedNotes: (userId: number, limit: number) => ipcRenderer.invoke(IPC_CHANNELS.MISTAKE_GET_MOST_CONFUSED, userId, limit),
    getAllMistakeCounts: (userId: number) => ipcRenderer.invoke(IPC_CHANNELS.MISTAKE_GET_ALL_COUNTS, userId),

    // Notes
    createNote: (data: any) => ipcRenderer.invoke(IPC_CHANNELS.NOTE_CREATE, data),
    getNotesBySession: (sessionId: number) => ipcRenderer.invoke(IPC_CHANNELS.NOTE_GET_BY_SESSION, sessionId),

    // Statistics
    updateStatistics: (noteNumber: number, data: any) => ipcRenderer.invoke(IPC_CHANNELS.STATS_UPDATE, noteNumber, data),
    getStatisticsByNote: (noteNumber: number) => ipcRenderer.invoke(IPC_CHANNELS.STATS_GET_BY_NOTE, noteNumber),
    getAllStatistics: (userId: number) => ipcRenderer.invoke(IPC_CHANNELS.STATS_GET_ALL, userId),
    getWeakestNotes: (limit: number) => ipcRenderer.invoke(IPC_CHANNELS.STATS_GET_WEAKEST, limit),

    // Songs
    getAllSongs: () => ipcRenderer.invoke(IPC_CHANNELS.SONG_GET_ALL),
    getSongNotes: (songId: number) => ipcRenderer.invoke(IPC_CHANNELS.SONG_GET_NOTES, songId),

    // Insights
    getLatestInsights: (userId: number, limit: number) => ipcRenderer.invoke(IPC_CHANNELS.INSIGHT_GET_LATEST, userId, limit),
    analyzeInsights: (userId: number) => ipcRenderer.invoke(IPC_CHANNELS.INSIGHT_ANALYZE, userId),

    // Migration
    migrateFromLocalStorage: (localStorageData: string) => ipcRenderer.invoke(IPC_CHANNELS.MIGRATE_FROM_LOCALSTORAGE, localStorageData)
  }
});
