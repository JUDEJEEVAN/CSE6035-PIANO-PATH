import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';

interface MigrationRecord {
  name: string;
}

export async function runMigrations(db: Database.Database): Promise<void> {
  // Create migrations tracking table
  db.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now') * 1000)
    );
  `);

  // Get applied migrations
  const applied = db.prepare('SELECT name FROM migrations').all() as MigrationRecord[];
  const appliedSet = new Set(applied.map(m => m.name));

  // Get migration files - look in dist/migrations after build
  // __dirname will be 'dist' when running the compiled code
  const migrationsDir = path.join(__dirname, 'migrations');

  console.log('[Migration] Looking for migrations in:', migrationsDir);

  if (!fs.existsSync(migrationsDir)) {
    console.log('[Migration] No migrations directory found at:', migrationsDir);
    return;
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  // Apply pending migrations
  for (const file of files) {
    if (appliedSet.has(file)) {
      console.log(`[Migration] Skipping ${file} (already applied)`);
      continue;
    }

    console.log(`[Migration] Applying ${file}...`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');

    try {
      db.exec(sql);
      db.prepare('INSERT INTO migrations (name) VALUES (?)').run(file);
      console.log(`[Migration] Applied ${file}`);
    } catch (error) {
      console.error(`[Migration] Failed to apply ${file}:`, error);
      throw error;
    }
  }
}
