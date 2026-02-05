# Smart Attendance Backend (Express + TypeScript + SQLite)

## Quick start

1. Install node (>=16) and npm
2. From the `backend` folder:
```bash
npm install
npm run dev
```

- Dev server uses `ts-node-dev` and listens on port `5000` by default.
- API base: `http://localhost:5000/api/`

## Endpoints

- `POST /api/students/register` (multipart/form-data: name, roll_number, photo) -> register student
- `GET /api/students` -> list students
- `POST /api/attendance/mark` (json: { student_id } or { roll_number }) -> mark attendance (prevents duplicates per day)
- `GET /api/attendance/today` -> today's attendance
- `GET /api/attendance/logs?date=YYYY-MM-DD` -> attendance logs

## Files of interest
- `src/db/database.ts` -> initializes ~/.project data/attendance.db (creates tables)
- `src/routes/students.ts` -> student registration & listing (saves uploaded images in src/uploads)
- `src/routes/attendance.ts` -> marking & querying attendance

## Notes
- Uses `better-sqlite3` for a fast synchronous SQLite API.
- Uploaded images are saved under `backend/src/uploads` and served at `/uploads/...`.
- The database file is at `backend/data/attendance.db`.
