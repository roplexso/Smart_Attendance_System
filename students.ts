import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import db from '../db/database';
import { Student } from '../types';

const router = express.Router();
const uploadDir = path.resolve(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadDir);
  },
  filename: function (_req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Register a student (multipart/form-data with optional photo)
router.post('/register', upload.single('photo'), (req, res) => {
  try {
    const { name, roll_number } = req.body;
    if (!name || !roll_number) {
      return res.status(400).json({ error: 'name and roll_number required' });
    }
    const image_path = req.file ? path.relative(path.resolve(__dirname, '..', '..'), req.file.path) : null;
    const stmt = db.prepare('INSERT INTO students (name, roll_number, image_path) VALUES (?, ?, ?)');
    const info = stmt.run(name, roll_number, image_path);
    const student: Student = {
      id: info.lastInsertRowid as number,
      name,
      roll_number,
      image_path: image_path || undefined,
    };
    res.json({ success: true, student });
  } catch (err: any) {
    if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'roll_number already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'internal_error', detail: String(err) });
  }
});

// list students
router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT id, name, roll_number, image_path, created_at FROM students ORDER BY id').all();
  res.json(rows as Student[]);
});

export default router;
