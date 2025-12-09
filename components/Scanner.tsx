import React, { useRef, useState, useEffect } from 'react';
import { Student, AttendanceRecord } from '../types';
import { identifyStudents } from '../services/geminiService';
import { ScanFace, Loader2, CheckCircle, Users, Camera } from 'lucide-react';

interface ScannerProps {
  students: Student[];
  onAttendanceMarked: (records: AttendanceRecord[]) => void;
}

export const Scanner: React.FC<ScannerProps> = ({ students, onAttendanceMarked }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [scanResult, setScanResult] = useState<{ count: number; names: string[] } | null>(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 1920 }, // Try to get higher res for room view
                height: { ideal: 1080 } 
            } 
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Camera error", err);
      }
    };
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScan = async () => {
    if (!videoRef.current || !canvasRef.current || isScanning) return;
    
    setIsScanning(true);
    setScanResult(null);

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) throw new Error("Canvas context failed");
      
      // Draw the current video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const snapshotUrl = canvas.toDataURL('image/jpeg', 0.9);

      // Call API
      const result = await identifyStudents(snapshotUrl, students);
      
      const identifiedRecords: AttendanceRecord[] = [];
      const identifiedNames: string[] = [];

      if (result.identifiedStudents && result.identifiedStudents.length > 0) {
          result.identifiedStudents.forEach(match => {
              const student = students.find(s => s.id === match.studentId);
              if (student) {
                  identifiedNames.push(student.fullName);
                  identifiedRecords.push({
                      id: crypto.randomUUID(),
                      studentId: student.id,
                      studentName: student.fullName,
                      timestamp: Date.now(),
                      confidence: match.confidence || 0.9,
                      snapshotUrl: snapshotUrl // Use the room image as proof
                  });
              }
          });
      }

      if (identifiedRecords.length > 0) {
          onAttendanceMarked(identifiedRecords);
          setScanResult({
              count: identifiedRecords.length,
              names: identifiedNames
          });
      } else {
          setScanResult({ count: 0, names: [] });
      }

    } catch (error) {
      console.error("Scan error", error);
      alert("Xatolik yuz berdi. Iltimos qayta urinib ko'ring.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold flex items-center text-blue-700">
            <Users className="mr-2" />
            Umumiy Xona Skaneri
            </h2>
            <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                {students.length} Talaba bazada
            </div>
        </div>

        <div className="relative mb-6 bg-gray-900 rounded-xl overflow-hidden aspect-video shadow-inner">
           <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover" 
          />
          <canvas ref={canvasRef} className="hidden" />
          
          {isScanning && (
            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white backdrop-blur-sm z-10">
              <Loader2 className="w-16 h-16 animate-spin mb-4 text-blue-400" />
              <p className="text-xl font-bold">Sinf tahlil qilinmoqda...</p>
              <p className="text-gray-300">Gemini barcha talabalarni qidirmoqda</p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <button
            onClick={handleScan}
            disabled={isScanning || students.length === 0}
            className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition flex items-center justify-center gap-2 shadow-lg transform hover:-translate-y-0.5
              ${isScanning || students.length === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200'}`}
          >
             <Camera className="w-6 h-6" />
            {students.length === 0 ? "Avval talabalarni ro'yxatga oling" : "Xonani Tekshirish va Davomat qilish"}
          </button>

          {scanResult && (
            <div className={`p-6 rounded-xl border-2 animate-in fade-in slide-in-from-bottom-4 ${
              scanResult.count > 0 
                ? 'bg-green-50 border-green-200' 
                : 'bg-yellow-50 border-yellow-200'
            }`}>
              <div className="flex items-start gap-4">
                {scanResult.count > 0 ? (
                    <div className="p-2 bg-green-100 rounded-full text-green-600">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                ) : (
                    <div className="p-2 bg-yellow-100 rounded-full text-yellow-600">
                        <ScanFace className="w-8 h-8" />
                    </div>
                )}
                
                <div className="flex-1">
                    <h3 className={`text-lg font-bold mb-2 ${scanResult.count > 0 ? 'text-green-800' : 'text-yellow-800'}`}>
                        {scanResult.count > 0 
                            ? `${scanResult.count} ta talaba aniqlandi!` 
                            : "Hech kim aniqlanmadi"}
                    </h3>
                    
                    {scanResult.count > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                            {scanResult.names.map((name, i) => (
                                <span key={i} className="bg-white border border-green-200 text-green-700 px-3 py-1 rounded-lg text-sm font-medium shadow-sm">
                                    {name}
                                </span>
                            ))}
                        </div>
                    )}
                     {scanResult.count === 0 && (
                        <p className="text-yellow-700 text-sm">
                            Kamera burchagini o'zgartirib qayta urinib ko'ring yoki talabalar ro'yxatdan o'tganiga ishonch hosil qiling.
                        </p>
                    )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-6 bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800 flex gap-3">
         <div className="p-2 bg-blue-100 rounded-full h-fit">
            <ScanFace className="w-4 h-4 text-blue-600" />
         </div>
         <div>
            <p className="font-bold mb-1">Qanday ishlatiladi?</p>
            <p>Kamerani butun sinf xonasiga qarating. "Xonani Tekshirish" tugmasini bosing. AI bir vaqtning o'zida bir nechta talabalarni aniqlaydi va davomatga kiritadi.</p>
         </div>
      </div>
    </div>
  );
};