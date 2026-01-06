import Database from 'better-sqlite3';
import { databaseService } from '../DatabaseService';
import type { User, CreateUserDTO, UpdateUserDTO } from '@/shared/types/database';

export class UserRepository {
  private db: Database.Database;

  constructor() {
    this.db = databaseService.getDatabase();
  }

  create(data: CreateUserDTO): number {
    const stmt = this.db.prepare(`
      INSERT INTO users (name)
      VALUES (?)
    `);

    const result = stmt.run(data.name);
    return result.lastInsertRowid as number;
  }

  findById(id: number): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE id = ?');
    return stmt.get(id) as User | null;
  }

  findByName(name: string): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE name = ?');
    return stmt.get(name) as User | null;
  }

  getAll(): User[] {
    const stmt = this.db.prepare('SELECT * FROM users ORDER BY created_at ASC');
    return stmt.all() as User[];
  }

  update(id: number, data: UpdateUserDTO): void {
    const stmt = this.db.prepare(`
      UPDATE users
      SET name = ?
      WHERE id = ?
    `);

    stmt.run(data.name, id);
  }

  delete(id: number): void {
    const stmt = this.db.prepare('DELETE FROM users WHERE id = ?');
    stmt.run(id);
  }
}
