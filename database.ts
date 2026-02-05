import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.resolve(__dirname, '..', '..', 'data', 'attendance.db');
const DATA_DIR = path.dirname(DB_PATH);
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(DB_PATH);
function init() {
  // Students table
  db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      roll_number TEXT UNIQUE NOT NULL,
      image_path TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Attendance table - unique per student per date
  db.exec(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      ts TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'face',
      FOREIGN KEY(student_id) REFERENCES students(id),
      UNIQUE(student_id, date)
    );
  `);
}

init();
export default db;
export { DB_PATH };
