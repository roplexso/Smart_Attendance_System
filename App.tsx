import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import StudentRegistration from './components/StudentRegistration';
import TimetableManager from './components/TimetableManager';
import AttendanceView from './components/AttendanceView';
import LiveAttendance from './components/LiveAttendance';
import CameraTest from './components/CameraTest';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AttendanceProvider } from './context/AttendanceContext';

function App() {
  return (
    <AuthProvider>
      <AttendanceProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <AppRoutes />
          </div>
        </Router>
      </AttendanceProvider>
    </AuthProvider>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route 
        path="/login" 
        element={!user ? <Login /> : <Navigate to="/dashboard" />} 
      />
      <Route 
        path="/dashboard" 
        element={user ? <Dashboard /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/register-student" 
        element={user ? <StudentRegistration /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/timetable" 
        element={user ? <TimetableManager /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/attendance" 
        element={user ? <AttendanceView /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/live-attendance" 
        element={user ? <LiveAttendance /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/camera-test" 
        element={<CameraTest />} 
      />
      <Route 
        path="/" 
        element={<Navigate to={user ? "/dashboard" : "/login"} />} 
      />
    </Routes>
  );
}

export default App;