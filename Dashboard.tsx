import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAttendance } from '../context/AttendanceContext';
import { 
  Users, 
  Calendar, 
  BarChart3, 
  Camera, 
  LogOut, 
  Menu,
  X,
  Clock,
  BookOpen
} from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { students, schedule, attendance, getCurrentPeriod } = useAttendance();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentPeriod = getCurrentPeriod();
  const todayAttendance = attendance.filter(a => a.date === format(new Date(), 'yyyy-MM-dd'));

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Register Student', href: '/register-student', icon: Users },
    { name: 'Manage Timetable', href: '/timetable', icon: Calendar },
    { name: 'View Attendance', href: '/attendance', icon: BookOpen },
    { name: 'Live Attendance', href: '/live-attendance', icon: Camera },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? '' : 'pointer-events-none'}`}>
        <div className={`fixed inset-0 bg-black bg-opacity-25 transition-opacity ${sidebarOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setSidebarOpen(false)} />
        <div className={`fixed top-0 left-0 h-full w-64 bg-white transform transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <Sidebar navigation={navigation} currentPath={location.pathname} user={user} logout={logout} />
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <Sidebar navigation={navigation} currentPath={location.pathname} user={user} logout={logout} />
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <div className="lg:hidden border-b border-gray-200 bg-white px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-600 hover:text-gray-900"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>

        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.hallTicket}</h1>
              <p className="mt-2 text-gray-600">Manage attendance and track student participation</p>
            </div>

            {/* Current Period Alert */}
            {currentPeriod && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-green-600 mr-2" />
                  <div>
                    <h3 className="text-green-800 font-medium">Active Period</h3>
                    <p className="text-green-700">
                      {currentPeriod.subject} is currently in session. Attendance window is open for 10 minutes.
                    </p>
                  </div>
                  <Link
                    to="/live-attendance"
                    className="ml-auto bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Mark Attendance
                  </Link>
                </div>
              </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Total Students"
                value={students.length.toString()}
                icon={Users}
                color="blue"
              />
              <StatsCard
                title="Today's Classes"
                value={schedule.find(s => s.day === format(new Date(), 'EEEE'))?.periods.length.toString() || '0'}
                icon={Calendar}
                color="green"
              />
              <StatsCard
                title="Present Today"
                value={todayAttendance.length.toString()}
                icon={BarChart3}
                color="purple"
              />
              <StatsCard
                title="Attendance Rate"
                value={students.length > 0 ? `${Math.round((todayAttendance.length / students.length) * 100)}%` : '0%'}
                icon={BookOpen}
                color="orange"
              />
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Attendance</h3>
                <div className="space-y-3">
                  {todayAttendance.slice(0, 5).map((record) => (
                    <div key={record.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                      <div>
                        <p className="font-medium text-gray-900">{record.studentName}</p>
                        <p className="text-sm text-gray-500">{record.subject}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">{format(new Date(record.timestamp), 'HH:mm')}</p>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Present
                        </span>
                      </div>
                    </div>
                  ))}
                  {todayAttendance.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No attendance records for today</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Today's Schedule</h3>
                <div className="space-y-3">
                  {schedule.find(s => s.day === format(new Date(), 'EEEE'))?.periods.map((period) => (
                    <div key={period.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                      <div>
                        <p className="font-medium text-gray-900">{period.subject}</p>
                        <p className="text-sm text-gray-500 capitalize">{period.type}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">{period.startTime} - {period.endTime}</p>
                        {currentPeriod?.id === period.id && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                  )) || <p className="text-gray-500 text-center py-4">No classes scheduled for today</p>}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({ navigation, currentPath, user, logout }: any) {
  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">AttendanceApp</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => (
          <Link
            key={item.name}
            to={item.href}
            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
              currentPath === item.href
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center mb-4">
          <div className="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-gray-700">
              {user?.hallTicket?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{user?.hallTicket}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center w-full px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <LogOut className="mr-3 h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, color }: any) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}