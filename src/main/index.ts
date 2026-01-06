import { app, BrowserWindow } from 'electron';
import * as path from 'path';
import { databaseService } from '@/infrastructure/database/DatabaseService';
import { setupDatabaseHandlers } from './ipc/handlers/database.handlers';
import { setupMigrationHandlers } from './ipc/handlers/migration.handlers';

let mainWindow: BrowserWindow | null = null;

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,   // SECURITY: Enable context isolation
      nodeIntegration: false     // SECURITY: Disable node integration
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  try {
    // Initialize database BEFORE creating window
    await databaseService.initialize();

    // Setup IPC handlers
    setupDatabaseHandlers();
    setupMigrationHandlers();

    // Create window
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  } catch (error) {
    console.error('[App] Initialization failed:', error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  // Close database connection
  databaseService.close();

  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  databaseService.close();
});
