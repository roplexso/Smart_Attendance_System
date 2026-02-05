import React, { useState } from 'react';
import { useAttendance, DaySchedule, Period } from '../context/AttendanceContext';
import { Plus, Edit2, Trash2, Save, X, Clock } from 'lucide-react';

export default function TimetableManager() {
  const { schedule, updateSchedule } = useAttendance();
  const [editingPeriod, setEditingPeriod] = useState<{day: string, period?: Period} | null>(null);
  const [editForm, setEditForm] = useState({
    subject: '',
    startTime: '',
    endTime: '',
    type: 'lecture' as 'lecture' | 'lab'
  });

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const handleAddPeriod = (day: string) => {
    setEditingPeriod({ day });
    setEditForm({
      subject: '',
      startTime: '',
      endTime: '',
      type: 'lecture'
    });
  };

  const handleEditPeriod = (day: string, period: Period) => {
    setEditingPeriod({ day, period });
    setEditForm({
      subject: period.subject,
      startTime: period.startTime,
      endTime: period.endTime,
      type: period.type
    });
  };

  const handleSavePeriod = () => {
    if (!editingPeriod) return;

    const { day, period } = editingPeriod;
    const newSchedule = [...schedule];
    const dayIndex = newSchedule.findIndex(s => s.day === day);
    
    if (dayIndex === -1) {
      newSchedule.push({ day, periods: [] });
    }

    const daySchedule = newSchedule[dayIndex >= 0 ? dayIndex : newSchedule.length - 1];

    if (period) {
      // Edit existing period
      const periodIndex = daySchedule.periods.findIndex(p => p.id === period.id);
      if (periodIndex >= 0) {
        daySchedule.periods[periodIndex] = {
          ...period,
          ...editForm
        };
      }
    } else {
      // Add new period
      const newPeriod: Period = {
        id: `${day.toLowerCase()}-${Date.now()}`,
        ...editForm
      };
      daySchedule.periods.push(newPeriod);
    }

    // Sort periods by start time
    daySchedule.periods.sort((a, b) => a.startTime.localeCompare(b.startTime));

    updateSchedule(newSchedule);
    setEditingPeriod(null);
  };

  const handleDeletePeriod = (day: string, periodId: string) => {
    const newSchedule = schedule.map(s => {
      if (s.day === day) {
        return {
          ...s,
          periods: s.periods.filter(p => p.id !== periodId)
        };
      }
      return s;
    });
    updateSchedule(newSchedule);
  };

  const getDaySchedule = (day: string): DaySchedule => {
    return schedule.find(s => s.day === day) || { day, periods: [] };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Manage Timetable</h1>
            <p className="mt-2 text-gray-600">
              Configure class schedules for each day of the week
            </p>
          </div>

          <div className="p-6">
            <div className="space-y-8">
              {daysOfWeek.map((day) => {
                const daySchedule = getDaySchedule(day);
                return (
                  <div key={day} className="border border-gray-200 rounded-lg">
                    <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="text-lg font-medium text-gray-900">{day}</h3>
                      <button
                        onClick={() => handleAddPeriod(day)}
                        className="flex items-center px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Period
                      </button>
                    </div>

                    <div className="p-4">
                      {daySchedule.periods.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                          <p>No periods scheduled for {day}</p>
                          <p className="text-sm">Click "Add Period" to get started</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {daySchedule.periods.map((period) => (
                            <div
                              key={period.id}
                              className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
                            >
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{period.subject}</h4>
                                <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                  <span className="flex items-center">
                                    <Clock className="h-4 w-4 mr-1" />
                                    {period.startTime} - {period.endTime}
                                  </span>
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    period.type === 'lab' 
                                      ? 'bg-purple-100 text-purple-800' 
                                      : 'bg-blue-100 text-blue-800'
                                  }`}>
                                    {period.type.toUpperCase()}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => handleEditPeriod(day, period)}
                                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDeletePeriod(day, period.id)}
                                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Edit Modal */}
        {editingPeriod && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingPeriod.period ? 'Edit Period' : 'Add New Period'}
                </h3>
                <button
                  onClick={() => setEditingPeriod(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject/Course Name
                  </label>
                  <input
                    type="text"
                    value={editForm.subject}
                    onChange={(e) => setEditForm(prev => ({ ...prev, subject: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Internet of Things Lab"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={editForm.startTime}
                      onChange={(e) => setEditForm(prev => ({ ...prev, startTime: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={editForm.endTime}
                      onChange={(e) => setEditForm(prev => ({ ...prev, endTime: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type
                  </label>
                  <select
                    value={editForm.type}
                    onChange={(e) => setEditForm(prev => ({ ...prev, type: e.target.value as 'lecture' | 'lab' }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="lecture">Lecture</option>
                    <option value="lab">Lab</option>
                  </select>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  onClick={() => setEditingPeriod(null)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSavePeriod}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Period
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}