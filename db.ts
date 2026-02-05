let db: any = null;

export async function initDB() {
  const SQL = (window as any).SQL;
  if (!SQL) throw new Error("SQL.js not loaded");
  db = new SQL.Database();
  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      roll TEXT UNIQUE NOT NULL,
      image BLOB
    );
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentId INTEGER,
      date TEXT,
      timestamp TEXT,
      UNIQUE(studentId, date)
    );
  `);
  return db;
}

export function getDB() {
  if (!db) throw new Error("Database not initialized. Call initDB() first.");
  return db;
}

// ✅ Add missing saveDB
export function saveDB() {
  if (!db) return null;
  const data = db.export();
  const blob = new Blob([data], { type: "application/octet-stream" });

  // Optionally persist to localStorage (or backend later)
  localStorage.setItem("attendanceDB", JSON.stringify(Array.from(new Uint8Array(data))));
  return blob;
}
