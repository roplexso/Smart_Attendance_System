import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAttendance } from '../context/AttendanceContext';
import { Camera, User, Save, RotateCcw, Check } from 'lucide-react';

export default function StudentRegistration() {
  const { user } = useAuth();
  const { addStudent } = useAttendance();

  const [name, setName] = useState('');
  const [hallTicket, setHallTicket] = useState('');
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [currentStream, setCurrentStream] = useState<MediaStream | null>(null);
  const [message, setMessage] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Start capture: request stream, then set state so <video> renders.
  const startCapture = async () => {
    try {
      setMessage('Starting camera...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      });

      // Set stream + enable capturing; attaching srcObject & play happens in useEffect
      setCurrentStream(stream);
      setIsCapturing(true);
      setMessage('');
    } catch (error: any) {
      console.error('Error accessing camera:', error);
      setMessage(`Camera error: ${error?.message || 'Unknown'}. Please allow camera access.`);
    }
  };

  // Attach stream to video element when available
  useEffect(() => {
    const attach = async () => {
      if (!isCapturing || !currentStream || !videoRef.current) return;

      const video = videoRef.current;
      try {
        // attach stream if not already attached
        if (video.srcObject !== currentStream) {
          video.srcObject = currentStream;
        }
        // attempt to play; browsers may throw if autoplay restricted
        await video.play();
      } catch (err) {
        console.error('Video play/attach error:', err);
        setMessage('Unable to start video playback. Check permissions or browser autoplay settings.');
      }
    };

    attach();
  }, [isCapturing, currentStream]);

  const stopCapture = () => {
    if (currentStream) {
      currentStream.getTracks().forEach((t) => t.stop());
      setCurrentStream(null);
    }
    // detach from element (if present)
    if (videoRef.current) {
      try {
        (videoRef.current.srcObject as MediaStream | null) = null;
      } catch {}
    }
    setIsCapturing(false);
  };

  // Capture single frame into hidden canvas
  const captureImage = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // If video metadata isn't ready, fallback to requested resolution
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(video, 0, 0, width, height);

    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImages((prev) => [...prev, imageData].slice(0, 5)); // cap at 5
  }, []);

  const removeCapturedImage = (index: number) => {
    setCapturedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const resetCapture = () => {
    setCapturedImages([]);
    stopCapture();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (capturedImages.length < 3) {
      setMessage('Please capture at least 3 images from different angles for better accuracy.');
      return;
    }

    try {
      addStudent({
        name,
        hallTicket,
        faceData: capturedImages,
        registeredBy: user?.email || '',
      });

      setMessage('Student registered successfully!');
      setName('');
      setHallTicket('');
      setCapturedImages([]);
      stopCapture();

      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error registering student:', error);
      setMessage('Error registering student. Please try again.');
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach((t) => t.stop());
      }
      if (videoRef.current) {
        try {
          (videoRef.current.srcObject as MediaStream | null) = null;
        } catch {}
      }
    };
    // Note: we purposely don't add currentStream to deps because we want this to run on unmount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Register New Student</h1>
            <p className="mt-2 text-gray-600">
              Capture multiple face angles for improved recognition accuracy
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Student Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Student Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter full name"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="hallTicket" className="block text-sm font-medium text-gray-700 mb-2">
                  Hall Ticket Number
                </label>
                <input
                  type="text"
                  id="hallTicket"
                  value={hallTicket}
                  onChange={(e) => setHallTicket(e.target.value)}
                  className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter hall ticket number"
                  required
                />
              </div>
            </div>

            {/* Camera Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Face Capture</h3>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Camera Feed */}
                <div className="space-y-4">
                  <div className="bg-black rounded-lg overflow-hidden relative" style={{ aspectRatio: '4/3' }}>
                    {isCapturing ? (
                      <>
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          width={640}
                          height={480}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs z-10">
                          Camera Active
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center">
                          <Camera className="mx-auto h-12 w-12 text-white mb-4" />
                          <p className="text-white">Camera feed will appear here</p>
                          <p className="text-xs text-gray-300 mt-2">Click "Start Camera" to begin</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-3">
                    {!isCapturing ? (
                      <button
                        type="button"
                        onClick={startCapture}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors flex items-center justify-center"
                      >
                        <Camera className="h-5 w-5 mr-2" />
                        Start Camera
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={captureImage}
                          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors flex items-center justify-center"
                        >
                          <Camera className="h-5 w-5 mr-2" />
                          Capture ({capturedImages.length})
                        </button>
                        <button
                          type="button"
                          onClick={stopCapture}
                          className="bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                        >
                          Stop
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Captured Images */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">
                      Captured Images ({capturedImages.length}/5)
                    </h4>
                    {capturedImages.length > 0 && (
                      <button
                        type="button"
                        onClick={resetCapture}
                        className="text-gray-600 hover:text-gray-800 flex items-center text-sm"
                      >
                        <RotateCcw className="h-4 w-4 mr-1" />
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                    {capturedImages.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={image}
                          alt={`Capture ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeCapturedImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  {capturedImages.length === 0 && (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <p className="text-gray-500">
                        Captured images will appear here.<br />
                        Capture from different angles for better accuracy.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Capture Guidelines:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Capture at least 3 images from different angles</li>
                <li>• Ensure good lighting and clear visibility of the face</li>
                <li>• Include front view, left profile, and right profile</li>
                <li>• Avoid shadows or reflections on the face</li>
              </ul>
            </div>

            {message && (
              <div
                className={`flex items-center space-x-2 p-3 rounded-lg ${
                  message.includes('Error')
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-green-50 text-green-700 border border-green-200'
                }`}
              >
                <Check className="h-5 w-5" />
                <span className="text-sm">{message}</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={capturedImages.length < 3}
                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center font-medium"
              >
                <Save className="h-5 w-5 mr-2" />
                Register Student
              </button>
            </div>
          </form>

          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>
      </div>
    </div>
  );
}
