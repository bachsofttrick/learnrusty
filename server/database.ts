import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function openDatabase(filename = process.env.DATABASE_PATH ?? 'data/learnrusty.sqlite') {
  const path = filename === ':memory:' ? filename : resolve(filename);
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS lesson_completions (
      lesson_id TEXT PRIMARY KEY, completed_at TEXT NOT NULL, xp INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS challenge_completions (
      challenge_id TEXT PRIMARY KEY, completed_at TEXT NOT NULL, xp INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS bookmarks (lesson_id TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lesson_id TEXT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value INTEGER NOT NULL);
    INSERT OR IGNORE INTO settings (key, value) VALUES ('weeklyGoal', 5);
  `);
  return db;
}

export function utcNow(): string {
  return new Date().toISOString();
}
