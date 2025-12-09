import React, { useRef, useState, useCallback } from 'react';
import { Student } from '../types';
import { Camera, Save, UserPlus, RefreshCw } from 'lucide-react';

interface RegistrationProps {
  onRegister: (student: Student) => void;
}

export const Registration: React.FC<RegistrationProps> = ({ onRegister }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState('');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Kamerani ochib bo'lmadi. Ruxsatlarni tekshiring.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
      }
    }
  }, []);

  const handleSave = () => {
    if (!name.trim() || !capturedImage) return;

    const newStudent: Student = {
      id: crypto.randomUUID(),
      fullName: name,
      photoUrl: capturedImage,
      registeredAt: Date.now(),
    };

    onRegister(newStudent);
    
    // Reset form
    setName('');
    setCapturedImage(null);
    alert("Talaba muvaffaqiyatli ro'yxatga olindi!");
  };

  const retake = () => {
    setCapturedImage(null);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
      <h2 className="text-2xl font-bold mb-6 flex items-center text-blue-700">
        <UserPlus className="mr-2" />
        Talaba Ro'yxatga Olish
      </h2>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Ism Familiya</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ism familiyani kiriting..."
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
        />
      </div>

      <div className="mb-6 relative bg-gray-900 rounded-xl overflow-hidden aspect-video flex items-center justify-center">
        {!capturedImage ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform scale-x-[-1]" 
          />
        ) : (
          <img src={capturedImage} alt="Captured" className="w-full h-full object-cover transform scale-x-[-1]" />
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="flex gap-4">
        {!capturedImage ? (
          <button
            onClick={capturePhoto}
            disabled={!stream}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-medium transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Camera className="w-5 h-5" />
            Rasmga Olish
          </button>
        ) : (
          <button
            onClick={retake}
            className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 px-6 rounded-xl font-medium transition flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            Qayta Olish
          </button>
        )}

        <button
          onClick={handleSave}
          disabled={!capturedImage || !name.trim()}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-xl font-medium transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-5 h-5" />
          Saqlash
        </button>
      </div>
    </div>
  );
};
