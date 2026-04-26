import React, { useRef, useEffect, useState } from 'react';
import { Camera, CameraOff } from 'lucide-react';
import { Card } from './ui';

export function WebcamFeed() {
  const videoRef = useRef(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let stream = null;
    
    const startWebcam = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720, facingMode: "user" } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasPermission(true);
      } catch (err) {
        console.error("Error accessing webcam:", err);
        setError("Camera permission denied or unavailable.");
        setHasPermission(false);
      }
    };

    startWebcam();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <Card className="relative overflow-hidden bg-black border-border shadow-2xl aspect-video w-full">
      {!hasPermission && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-card">
          <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center mb-4 animate-pulse">
            <Camera className="w-6 h-6 text-accent" />
          </div>
          <p className="text-sm font-bold text-muted animate-pulse">Requesting Camera Access...</p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-card">
          <div className="w-12 h-12 rounded-full bg-danger/20 flex items-center justify-center mb-4">
            <CameraOff className="w-6 h-6 text-danger" />
          </div>
          <p className="text-sm font-bold text-muted">{error}</p>
        </div>
      )}

      <video 
        ref={videoRef}
        autoPlay 
        playsInline 
        muted 
        className={`w-full h-full object-cover transform -scale-x-100 transition-opacity duration-1000 ${hasPermission ? 'opacity-100' : 'opacity-0'}`}
      />
      
      {/* Recording Indicator Overlay */}
      {hasPermission && (
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
          <div className="w-2 h-2 rounded-full bg-danger animate-pulse" />
          <span className="text-[10px] font-black tracking-widest uppercase text-white">Live</span>
        </div>
      )}
    </Card>
  );
}
