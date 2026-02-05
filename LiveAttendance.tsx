import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { Camera, Users, Clock, CheckCircle, StopCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function LiveAttendance() {
  const { students, getCurrentPeriod, markAttendance, getAttendanceForDate } = useAttendance();
  const [isCapturing, setIsCapturing] = useState(false);
  const [recognizedStudents, setRecognizedStudents] = useState<Set<string>>(new Set());
  const [currentStream, setCurrentStream] = useState<MediaStream | null>(null);
  const [detectionActive, setDetectionActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const currentPeriod = getCurrentPeriod();
  const todayAttendance = getAttendanceForDate(format(new Date(), 'yyyy-MM-dd'));
  const currentPeriodAttendance = todayAttendance.filter(a => a.periodId === currentPeriod?.id);

  const startCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = async () => {
          try {
            await videoRef.current!.play();
            setIsCapturing(true);
          } catch (playError) {
            console.error('Error playing live attendance video:', playError);
            alert('Error starting video playback');
          }
        };
        setCurrentStream(stream);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert(`Camera error: ${error.message}. Please allow camera access.`);
    }
  };

  const stopCapture = () => {
    if (currentStream) {
      currentStream.getTracks().forEach(track => track.stop());
      setCurrentStream(null);
    }
    setIsCapturing(false);
    setDetectionActive(false);
  };

  // Simulated face detection and recognition
  const detectFaces = useCallback(() => {
    if (!isCapturing || !detectionActive || !currentPeriod) return;

    // In a real implementation, this would use TensorFlow.js or similar
    // For demo purposes, we'll simulate random recognition
    const availableStudents = students.filter(s => !recognizedStudents.has(s.id));
    
    if (availableStudents.length > 0 && Math.random() > 0.8) {
      const randomStudent = availableStudents[Math.floor(Math.random() * availableStudents.length)];
      
      // Simulate successful recognition
      markAttendance(randomStudent.id, currentPeriod.id);
      setRecognizedStudents(prev => new Set([...prev, randomStudent.id]));
    }
  }, [isCapturing, detectionActive, currentPeriod, students, recognizedStudents, markAttendance]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (detectionActive && currentPeriod) {
      interval = setInterval(detectFaces, 2000); // Check every 2 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [detectFaces, detectionActive, currentPeriod]);

  const toggleDetection = () => {
    setDetectionActive(!detectionActive);
  };

  const getRecognitionProgress = () => {
    return Math.round((currentPeriodAttendance.length / students.length) * 100);
  };

  if (!currentPeriod) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <Clock className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No Active Period</h2>
            <p className="text-gray-600 mb-6">
              There is no active class period at the moment. Attendance can only be marked during the first 10 minutes of a scheduled class.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 text-sm">
                The attendance window opens during scheduled class times and remains active for the first 10 minutes of each period.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Live Attendance</h1>
                <p className="mt-2 text-gray-600">
                  Automatic face detection for {currentPeriod.subject}
                </p>
              </div>
              <div className="mt-4 sm:mt-0 flex items-center space-x-4">
                <div className="text-sm text-gray-600">
                  {format(new Date(), 'HH:mm:ss')}
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  Active Period
                </span>
              </div>
            </div>
          </div>

          {/* Current Period Info */}
          <div className="px-6 py-4 bg-blue-50 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-blue-900">{currentPeriod.subject}</h3>
                <p className="text-sm text-blue-700">
                  {currentPeriod.startTime} - {currentPeriod.endTime} • {currentPeriod.type.toUpperCase()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-blue-900">
                  {currentPeriodAttendance.length}/{students.length}
                </p>
                <p className="text-sm text-blue-700">Students Present</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
            {/* Camera Feed */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-black rounded-lg overflow-hidden relative" style={{ aspectRatio: '16/9' }}>
                {isCapturing ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                      style={{ transform: 'scaleX(-1)', backgroundColor: 'black' }}
                    />
                    <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm z-10">
                      Camera Active
                    </div>
                    {detectionActive && (
                      <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center z-10">
                        <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                        Detecting Faces
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center">
                      <Camera className="mx-auto h-16 w-16 text-white mb-4" />
                      <p className="text-white text-lg">Camera feed will appear here</p>
                      <p className="text-gray-300 text-sm">Start the camera to begin face detection</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Camera Controls */}
              <div className="flex space-x-3">
                {!isCapturing ? (
                  <button
                    onClick={startCapture}
                    className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors flex items-center justify-center font-medium"
                  >
                    <Camera className="h-5 w-5 mr-2" />
                    Start Camera
                  </button>
                ) : (
                  <>
                    <button
                      onClick={toggleDetection}
                      className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center ${
                        detectionActive
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {detectionActive ? (
                        <>
                          <StopCircle className="h-5 w-5 mr-2" />
                          Stop Detection
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-5 w-5 mr-2" />
                          Start Detection
                        </>
                      )}
                    </button>
                    <button
                      onClick={stopCapture}
                      className="bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Stop Camera
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Attendance Status */}
            <div className="space-y-6">
              {/* Progress */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">Recognition Progress</h3>
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Attendance Rate</span>
                    <span>{getRecognitionProgress()}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${getRecognitionProgress()}%` }}
                    ></div>
                  </div>
                </div>
                <p className="text-sm text-gray-500">
                  {currentPeriodAttendance.length} of {students.length} students recognized
                </p>
              </div>

              {/* Recently Recognized */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">Present Students</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {currentPeriodAttendance.length > 0 ? (
                    currentPeriodAttendance.map(record => (
                      <div key={record.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{record.studentName}</p>
                          <p className="text-xs text-gray-500">
                            {students.find(s => s.id === record.studentId)?.hallTicket}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Present
                          </span>
                          <p className="text-xs text-gray-500 mt-1">
                            {format(new Date(record.timestamp), 'HH:mm')}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-gray-500">
                      <Users className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                      <p className="text-sm">No students detected yet</p>
                      <p className="text-xs">Start face detection to begin</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Instructions:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Ensure students face the camera clearly</li>
                  <li>• Good lighting improves recognition accuracy</li>
                  <li>• Attendance window is active for 10 minutes</li>
                  <li>• Each student is marked only once per period</li>
                </ul>
              </div>
            </div>
          </div>

          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>
      </div>
    </div>
  );
}