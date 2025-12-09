import React, { useState, useEffect } from 'react';
import { ViewState, Student, AttendanceRecord } from './types';
import { Registration } from './components/Registration';
import { Scanner } from './components/Scanner';
import { Report } from './components/Report';
import { db } from './services/db';
import { LayoutDashboard, UserPlus, ScanLine, GraduationCap } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('scan');
  const [students, setStudents] = useState<Student[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  // Load data from DB on mount
  useEffect(() => {
    setStudents(db.getStudents());
    setRecords(db.getRecords());
  }, []);

  const handleRegister = (newStudent: Student) => {
    // Optimistic UI update
    const updatedStudents = [...students, newStudent];
    setStudents(updatedStudents);
    // Persist to DB
    db.saveStudent(newStudent);
    setView('scan'); 
  };

  const handleAttendance = (newRecords: AttendanceRecord[]) => {
    // Filter duplicates (prevent adding same person multiple times in a short window locally)
    const validNewRecords = newRecords.filter(newRecord => {
        const lastRecord = records.find(r => r.studentId === newRecord.studentId && (Date.now() - r.timestamp < 300000)); // 5 min debounce
        return !lastRecord;
    });

    if (validNewRecords.length > 0) {
        setRecords(prev => [...validNewRecords, ...prev]);
        db.saveRecords(validNewRecords);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600 cursor-pointer" onClick={() => setView('scan')}>
            <GraduationCap className="w-8 h-8" />
            <div className="leading-none">
                <span className="block text-xl font-bold tracking-tight text-gray-900">Smart<span className="text-indigo-600">Davomat</span></span>
                <span className="text-xs text-gray-500 font-medium">AI Nazorat Tizimi</span>
            </div>
          </div>
          
          <nav className="flex items-center gap-1 bg-gray-100 p-1.5 rounded-xl">
            <button
              onClick={() => setView('register')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                view === 'register' ? 'bg-white text-indigo-600 shadow-sm scale-105' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Ro'yxatga Olish</span>
            </button>
            <button
              onClick={() => setView('scan')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                view === 'scan' ? 'bg-white text-indigo-600 shadow-sm scale-105' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <ScanLine className="w-4 h-4" />
              <span className="hidden sm:inline">Skaner</span>
            </button>
            <button
              onClick={() => setView('report')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                view === 'report' ? 'bg-white text-indigo-600 shadow-sm scale-105' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Hisobot</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-8">
        
        {view === 'register' && (
          <div className="animate-in fade-in duration-500">
             <div className="mb-8 text-center max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Yangi Talabani Qo'shish</h1>
                <p className="text-gray-500">Talabaning yuzini aniq qilib rasmga oling va ma'lumotlar bazasiga kiriting.</p>
             </div>
            <Registration onRegister={handleRegister} />
          </div>
        )}

        {view === 'scan' && (
          <div className="animate-in fade-in duration-500">
             <div className="mb-8 text-center max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Sinf Xonasi Nazorati</h1>
                <p className="text-gray-500">Kamerani sinfga qarating. Tizim avtomatik ravishda barcha talabalarni aniqlaydi.</p>
             </div>
            <Scanner students={students} onAttendanceMarked={handleAttendance} />
          </div>
        )}

        {view === 'report' && (
          <div className="animate-in fade-in duration-500">
             <div className="mb-8 text-center max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Davomat Hisoboti</h1>
                <p className="text-gray-500">Bugungi dars jarayonida qatnashgan va qatnashmagan talabalar statistikasi.</p>
             </div>
            <Report students={students} records={records} />
          </div>
        )}

      </main>

      <footer className="bg-white border-t border-gray-200 py-8 text-center text-gray-500 text-sm">
        <p className="mb-2">&copy; 2024 Smart Davomat tizimi.</p>
        <p className="text-gray-400 text-xs">Powered by Google Gemini 2.0 Multimodal AI</p>
      </footer>
    </div>
  );
};

export default App;