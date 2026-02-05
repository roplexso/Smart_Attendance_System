export interface Student {
  id: number;
  name: string;
  roll_number: string;
  image_path?: string;
  created_at?: string;
}
export interface AttendanceRow {
  id: number;
  student_id: number;
  date: string;
  time: string;
  ts: string;
  source: string;
  name?: string;
  roll_number?: string;
}
