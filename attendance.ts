import express from 'express';
import db from '../db/database';
import dayjs from 'dayjs';
import { AttendanceRow } from '../types';

const router = express.Router();

// mark attendance - accepts { student_id } or { roll_number }
router.post('/mark', (req, res) => {
  try {
    const { student_id, roll_number, source } = req.body;
    let sid = student_id;
    if (!sid && roll_number) {
      const row = db.prepare('SELECT id FROM students WHERE roll_number = ?').get(roll_number);
      if (!row) return res.status(404).json({ error: 'student_not_found' });
      sid = row.id;
    }
    if (!sid) return res.status(400).json({ error: 'student_id or roll_number required' });
    const today = dayjs().format('YYYY-MM-DD');
    const now = dayjs().format('HH:mm:ss');
    const ts = dayjs().toISOString();
    try {
      const insert = db.prepare('INSERT INTO attendance (student_id, date, time, ts, source) VALUES (?, ?, ?, ?, ?)');
      const info = insert.run(sid, today, now, ts, source || 'face');
      const row = db.prepare(`SELECT a.id, a.student_id, a.date, a.time, a.ts, a.source, s.name, s.roll_number 
                              FROM attendance a JOIN students s ON s.id=a.student_id WHERE a.id = ?`).get(info.lastInsertRowid);
      res.json({ success: true, attendance: row as AttendanceRow });
    } catch (err: any) {
      // UNIQUE constraint violation -> already marked today
      if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        const existing = db.prepare('SELECT a.id, a.student_id, a.date, a.time, a.ts, a.source, s.name, s.roll_number FROM attendance a JOIN students s ON s.id=a.student_id WHERE a.student_id = ? AND a.date = ?').get(sid, today);
        return res.status(200).json({ success: false, already_marked: true, attendance: existing });
      }
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal_error', detail: String(err) });
  }
});

// get today's attendance
router.get('/today', (_req, res) => {
  const today = dayjs().format('YYYY-MM-DD');
  const rows = db.prepare(`SELECT a.id, a.student_id, a.date, a.time, a.ts, a.source, s.name, s.roll_number 
                           FROM attendance a JOIN students s ON s.id=a.student_id WHERE a.date = ? ORDER BY a.time`).all(today);
  res.json(rows as AttendanceRow[]);
});

// get logs (optional ?date=YYYY-MM-DD)
router.get('/logs', (req, res) => {
  const date = req.query.date as string | undefined;
  if (date) {
    const rows = db.prepare(`SELECT a.id, a.student_id, a.date, a.time, a.ts, a.source, s.name, s.roll_number 
                           FROM attendance a JOIN students s ON s.id=a.student_id WHERE a.date = ? ORDER BY a.time`).all(date);
    return res.json(rows as AttendanceRow[]);
  }
  const rows = db.prepare(`SELECT a.id, a.student_id, a.date, a.time, a.ts, a.source, s.name, s.roll_number 
                           FROM attendance a JOIN students s ON s.id=a.student_id ORDER BY a.date DESC, a.time DESC`).all();
  res.json(rows as AttendanceRow[]);
});

export default router;
