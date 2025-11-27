import React, { useRef, useEffect, useState, useCallback } from 'react';
import Button from './Button';
import { Camera as CameraIcon, RotateCw } from 'lucide-react';

interface CameraProps {
  onCapture: (imageSrc: string) => void;
  onCancel: () => void;
}

const Camera: React.FC<CameraProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');
  const [countdown, setCountdown] = useState<number | null>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError('카메라에 접근할 수 없습니다. 권한을 확인해주세요.');
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  useEffect(() => {
    startCamera();
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCaptureClick = useCallback(() => {
    setCountdown(3);
  }, []);

  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }

    if (countdown === 0) {
      capturePhoto();
      setCountdown(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas size to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw image
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1); // Mirror flip for selfie consistency
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageSrc = canvas.toDataURL('image/jpeg', 0.9);
        stopCamera();
        onCapture(imageSrc);
      }
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <p className="text-red-400 mb-4">{error}</p>
        <Button onClick={onCancel} variant="secondary">돌아가기</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-black relative overflow-hidden">
      <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
        {/* Video Feed */}
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="absolute min-w-full min-h-full object-cover transform -scale-x-100" 
        />
        
        {/* Face Guide Overlay */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-64 h-80 border-2 border-white/30 rounded-[50%] border-dashed opacity-50 relative">
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white/50 text-sm">
                얼굴을 여기에 맞춰주세요
             </div>
          </div>
          {/* Scan line effect */}
          <div className="absolute w-full h-1 bg-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-[scan_3s_ease-in-out_infinite]" style={{top: '0%'}}></div>
        </div>

        {/* Countdown Overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-20">
            <span className="text-9xl font-bold text-white animate-bounce">{countdown === 0 ? '찰칵!' : countdown}</span>
          </div>
        )}
      </div>

      <div className="p-8 bg-slate-900/90 backdrop-blur-md flex justify-between items-center z-10">
        <button 
          onClick={onCancel}
          className="p-4 rounded-full bg-slate-800 text-white hover:bg-slate-700 transition"
        >
          <RotateCw size={24} />
        </button>

        <button 
          onClick={handleCaptureClick}
          disabled={countdown !== null}
          className="w-20 h-20 rounded-full bg-white border-4 border-slate-300 flex items-center justify-center hover:scale-105 transition shadow-[0_0_20px_rgba(255,255,255,0.3)]"
        >
          <div className="w-16 h-16 rounded-full bg-blue-600 hover:bg-blue-500 transition" />
        </button>

        <div className="w-12" /> {/* Spacer for centering */}
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Camera;