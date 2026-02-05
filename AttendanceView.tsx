import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { format, subDays, addDays } from 'date-fns';
import { 
  Calendar, 
  Download, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  Users,
  BookOpen,
  CheckCircle,
  XCircle
} from 'lucide-react';

export default function AttendanceView() {
  const { students, attendance, schedule, exportAttendance } = useAttendance();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');

  const todayAttendance = attendance.filter(record => record.date === selectedDate);
  const filteredAttendance = todayAttendance.filter(record => {
    const matchesSearch = record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         students.find(s => s.id === record.studentId)?.hallTicket.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = selectedSubject === 'all' || record.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  const allSubjects = [...new Set(attendance.map(a => a.subject))];
  const selectedDaySchedule = schedule.find(s => s.day === format(new Date(selectedDate), 'EEEE'));
  
  const handleDateChange = (direction: 'prev' | 'next') => {
    const currentDate = new Date(selectedDate);
    const newDate = direction === 'prev' ? subDays(currentDate, 1) : addDays(currentDate, 1);
    setSelectedDate(format(newDate, 'yyyy-MM-dd'));
  };

  const handleExport = () => {
    const startDate = format(subDays(new Date(selectedDate), 30), 'yyyy-MM-dd');
    const endDate = selectedDate;
    exportAttendance(startDate, endDate);
  };

  const getStudentAttendanceStatus = (studentId: string, periodId: string) => {
    return todayAttendance.some(a => a.studentId === studentId && a.periodId === periodId);
  };

  const getAttendanceRate = (studentId: string) => {
    const studentRecords = attendance.filter(a => a.studentId === studentId);
    const totalPossibleClasses = schedule.reduce((total, day) => total + day.periods.length, 0) * 30; // Approximate
    return totalPossibleClasses > 0 ? Math.round((studentRecords.length / totalPossibleClasses) * 100) : 0;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Attendance Records</h1>
                <p className="mt-2 text-gray-600">View and manage student attendance data</p>
              </div>
              <button
                onClick={handleExport}
                className="mt-4 sm:mt-0 flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="h-5 w-5 mr-2" />
                Export Data
              </button>
            </div>
          </div>

          {/* Filters and Controls */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Date Navigation */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleDateChange('prev')}
                  className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={() => handleDateChange('next')}
                  className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Search */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search students..."
                />
              </div>

              {/* Subject Filter */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Subjects</option>
                  {allSubjects.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-end space-x-4 text-sm text-gray-600">
                <span className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  {students.length} Students
                </span>
                <span className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-1 text-green-600" />
                  {filteredAttendance.length} Present
                </span>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <BookOpen className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Classes Today</p>
                    <p className="text-lg font-bold text-gray-900">
                      {selectedDaySchedule?.periods.length || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Present Today</p>
                    <p className="text-lg font-bold text-gray-900">{todayAttendance.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Attendance Rate</p>
                    <p className="text-lg font-bold text-gray-900">
                      {students.length > 0 ? Math.round((todayAttendance.length / (students.length * (selectedDaySchedule?.periods.length || 1))) * 100) : 0}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Attendance Table */}
          <div className="overflow-x-auto">
            {selectedDaySchedule && selectedDaySchedule.periods.length > 0 ? (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Hall Ticket
                    </th>
                    {selectedDaySchedule.periods.map(period => (
                      <th key={period.id} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div>
                          <div className="truncate max-w-24">{period.subject}</div>
                          <div className="text-xs text-gray-400 mt-1">
                            {period.startTime}-{period.endTime}
                          </div>
                        </div>
                      </th>
                    ))}
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {students.map(student => (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{student.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {student.hallTicket}
                      </td>
                      {selectedDaySchedule.periods.map(period => (
                        <td key={period.id} className="px-6 py-4 whitespace-nowrap text-center">
                          {getStudentAttendanceStatus(student.id, period.id) ? (
                            <CheckCircle className="h-5 w-5 text-green-600 mx-auto" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-400 mx-auto" />
                          )}
                        </td>
                      ))}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          getAttendanceRate(student.id) >= 75 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {getAttendanceRate(student.id)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-12">
                <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Classes Scheduled</h3>
                <p className="text-gray-600">
                  There are no classes scheduled for {format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}