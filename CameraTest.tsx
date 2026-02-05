import React, { useState, useRef, useEffect } from 'react';
import { Camera, AlertCircle } from 'lucide-react';

export default function CameraTest() {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState('');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const startCamera = async () => {
    try {
      setError('');
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        try {
          await videoRef.current.play();
        } catch (playErr) {
          // autoplay policies may prevent immediate play; still consider stream active
          console.warn('play() failed:', playErr);
        }
        setIsActive(true);
        setStream(mediaStream);
      } else {
        // If videoRef not available (unlikely here), still store stream and set active so useEffect can attach.
        setStream(mediaStream);
        setIsActive(true);
      }
    } catch (err: any) {
      console.error('Camera error:', err);
      setError(`Camera access failed: ${err?.message || 'Unknown error'}`);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setIsActive(false);
    if (videoRef.current) {
      try {
        (videoRef.current.srcObject as MediaStream | null) = null;
      } catch {}
    }
  };

  // attach stream if component rerenders and videoRef becomes available
  useEffect(() => {
    async function attach() {
      if (stream && videoRef.current) {
        if (videoRef.current.srcObject !== stream) {
          videoRef.current.srcObject = stream;
        }
        try {
          await videoRef.current.play();
        } catch (err) {
          console.warn('Video play error in effect:', err);
        }
      }
    }
    attach();
  }, [stream]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current) {
        try {
          (videoRef.current.srcObject as MediaStream | null) = null;
        } catch {}
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Camera Test</h1>

          {error && (
            <div className="mb-4 flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-lg">
              <AlertCircle className="h-5 w-5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div className="bg-black rounded-lg overflow-hidden relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                width={640}
                height={480}
                className="w-full h-auto object-cover"
                style={{ display: isActive ? 'block' : 'none' }}
              />

              {!isActive && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <Camera className="mx-auto h-12 w-12 text-white mb-4" />
                    <p className="text-white">Click start to test camera</p>
                  </div>
                </div>
              )}

              {isActive && (
                <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs">
                  Camera Active
                </div>
              )}
            </div>

            <div className="flex space-x-3">
              {!isActive ? (
                <button
                  onClick={startCamera}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                >
                  <Camera className="h-5 w-5 mr-2" />
                  Start Camera
                </button>
              ) : (
                <button
                  onClick={stopCamera}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Stop Camera
                </button>
              )}
            </div>

            <div className="text-sm text-gray-600 space-y-1">
              <p>
                <strong>Debug Info:</strong>
              </p>
              <p>Camera Active: {isActive ? 'Yes' : 'No'}</p>
              <p>Stream: {stream ? 'Connected' : 'None'}</p>
              <p>Video Element: {videoRef.current ? 'Ready' : 'Not Ready'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
