import React, { createContext, useContext, useState, useEffect } from 'react';
import { format, isWithinInterval, addMinutes } from 'date-fns';

export interface Student {
  id: string;
  name: string;
  hallTicket: string;
  faceData: string[];
  registeredBy: string;
  createdAt: Date;
}

export interface Period {
  id: string;
  subject: string;
  startTime: string;
  endTime: string;
  type: 'lecture' | 'lab';
}

export interface DaySchedule {
  day: string;
  periods: Period[];
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  periodId: string;
  subject: string;
  date: string;
  timestamp: Date;
  marked: boolean;
}

interface AttendanceContextType {
  students: Student[];
  schedule: DaySchedule[];
  attendance: AttendanceRecord[];
  addStudent: (student: Omit<Student, 'id' | 'createdAt'>) => void;
  updateSchedule: (newSchedule: DaySchedule[]) => void;
  markAttendance: (studentId: string, periodId: string) => void;
  getCurrentPeriod: () => Period | null;
  getAttendanceForDate: (date: string) => AttendanceRecord[];
  exportAttendance: (startDate: string, endDate: string) => void;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

export function AttendanceProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [schedule, setSchedule] = useState<DaySchedule[]>([
    {
      day: 'Monday',
      periods: [
        { id: 'mon-1', subject: 'Internet of Things Lab', startTime: '09:00', endTime: '12:40', type: 'lab' },
        { id: 'mon-2', subject: 'Cryptography and Network Security', startTime: '13:20', endTime: '14:10', type: 'lecture' },
        { id: 'mon-3', subject: 'Project Management', startTime: '14:15', endTime: '15:10', type: 'lecture' }
      ]
    },
    { day: 'Tuesday', periods: [] },
    { day: 'Wednesday', periods: [] },
    { day: 'Thursday', periods: [] },
    { day: 'Friday', periods: [] },
    { day: 'Saturday', periods: [] }
  ]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    // Load data from localStorage on mount
    const storedStudents = localStorage.getItem('attendance_students');
    const storedSchedule = localStorage.getItem('attendance_schedule');
    const storedAttendance = localStorage.getItem('attendance_records');

    if (storedStudents) setStudents(JSON.parse(storedStudents));
    if (storedSchedule) setSchedule(JSON.parse(storedSchedule));
    if (storedAttendance) setAttendance(JSON.parse(storedAttendance));
  }, []);

  useEffect(() => {
    localStorage.setItem('attendance_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('attendance_schedule', JSON.stringify(schedule));
  }, [schedule]);

  useEffect(() => {
    localStorage.setItem('attendance_records', JSON.stringify(attendance));
  }, [attendance]);

  const addStudent = (studentData: Omit<Student, 'id' | 'createdAt'>) => {
    const newStudent: Student = {
      ...studentData,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setStudents(prev => [...prev, newStudent]);
  };

  const updateSchedule = (newSchedule: DaySchedule[]) => {
    setSchedule(newSchedule);
  };

  const getCurrentPeriod = (): Period | null => {
    const now = new Date();
    const currentDay = format(now, 'EEEE');
    const currentTime = format(now, 'HH:mm');

    const todaySchedule = schedule.find(s => s.day === currentDay);
    if (!todaySchedule) return null;

    return todaySchedule.periods.find(period => {
      const [startHour, startMin] = period.startTime.split(':').map(Number);
      const [endHour, endMin] = period.endTime.split(':').map(Number);
      
      const periodStart = new Date(now);
      periodStart.setHours(startHour, startMin, 0, 0);
      
      const periodEnd = new Date(now);
      periodEnd.setHours(endHour, endMin, 0, 0);
      
      const attendanceWindow = addMinutes(periodStart, 10);

      return isWithinInterval(now, { start: periodStart, end: attendanceWindow });
    }) || null;
  };

  const markAttendance = (studentId: string, periodId: string) => {
    const student = students.find(s => s.id === studentId);
    const currentPeriod = getCurrentPeriod();
    
    if (!student || !currentPeriod || currentPeriod.id !== periodId) return;

    const today = format(new Date(), 'yyyy-MM-dd');
    const existingRecord = attendance.find(
      a => a.studentId === studentId && a.periodId === periodId && a.date === today
    );

    if (!existingRecord) {
      const newRecord: AttendanceRecord = {
        id: Date.now().toString(),
        studentId,
        studentName: student.name,
        periodId,
        subject: currentPeriod.subject,
        date: today,
        timestamp: new Date(),
        marked: true
      };
      setAttendance(prev => [...prev, newRecord]);
    }
  };

  const getAttendanceForDate = (date: string): AttendanceRecord[] => {
    return attendance.filter(a => a.date === date);
  };

  const exportAttendance = (startDate: string, endDate: string) => {
    const filteredRecords = attendance.filter(record => 
      record.date >= startDate && record.date <= endDate
    );

    const csvContent = [
      ['Student Name', 'Hall Ticket', 'Subject', 'Date', 'Time', 'Status'].join(','),
      ...filteredRecords.map(record => [
        record.studentName,
        students.find(s => s.id === record.studentId)?.hallTicket || '',
        record.subject,
        record.date,
        format(new Date(record.timestamp), 'HH:mm:ss'),
        record.marked ? 'Present' : 'Absent'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${startDate}_to_${endDate}.csv`;
    a.click();
  };

  return (
    <AttendanceContext.Provider value={{
      students,
      schedule,
      attendance,
      addStudent,
      updateSchedule,
      markAttendance,
      getCurrentPeriod,
      getAttendanceForDate,
      exportAttendance
    }}>
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  const context = useContext(AttendanceContext);
  if (context === undefined) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
}