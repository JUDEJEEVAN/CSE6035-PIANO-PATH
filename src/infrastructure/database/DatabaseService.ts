import Database from 'better-sqlite3';
import * as path from 'path';
import { app } from 'electron';
import { runMigrations } from './migrations/migrator';

export class DatabaseService {
  private static instance: DatabaseService;
  private db: Database.Database | null = null;
  private dbPath: string;

  private constructor() {
    // Store database in app data directory
    const userDataPath = app.getPath('userData');
    this.dbPath = path.join(userDataPath, 'piano-path.db');
  }

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async initialize(): Promise<void> {
    if (this.db) {
      return; // Already initialized
    }

    try {
      this.db = new Database(this.dbPath, { verbose: console.log });

      // Enable foreign keys
      this.db.pragma('foreign_keys = ON');

      // Run migrations
      await runMigrations(this.db);

      console.log('[Database] Initialized successfully at:', this.dbPath);
    } catch (error) {
      console.error('[Database] Initialization failed:', error);
      throw error;
    }
  }

  getDatabase(): Database.Database {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.db;
  }

  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log('[Database] Closed');
    }
  }
}

export const databaseService = DatabaseService.getInstance();
