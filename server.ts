import express from 'express';
import cors from 'cors';
import path from 'path';
import studentsRouter from './routes/students';
import attendanceRouter from './routes/attendance';
import db from './db/database';

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// expose uploads folder as static so frontend can fetch images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/students', studentsRouter);
app.use('/api/attendance', attendanceRouter);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Smart Attendance backend running on http://localhost:${PORT}`);
});
