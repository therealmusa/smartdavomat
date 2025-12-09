import React from 'react';
import { AttendanceRecord, Student } from '../types';
import { ClipboardList, UserX, UserCheck, Calendar } from 'lucide-react';

interface ReportProps {
  students: Student[];
  records: AttendanceRecord[];
}

export const Report: React.FC<ReportProps> = ({ students, records }) => {
  
  // Get unique students present today (simplified for demo)
  const presentStudentIds = new Set(records.map(r => r.studentId));

  const sortedRecords = [...records].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <ClipboardList className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Jami Talabalar</p>
            <p className="text-2xl font-bold text-gray-800">{students.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-lg">
            <UserCheck className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Darsda Qatnashdi</p>
            <p className="text-2xl font-bold text-gray-800">{presentStudentIds.size}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-lg">
            <UserX className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Qatnashmadi</p>
            <p className="text-2xl font-bold text-gray-800">{Math.max(0, students.length - presentStudentIds.size)}</p>
          </div>
        </div>
      </div>

      {/* Main List */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-500" />
            Davomat Tarixi
          </h2>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Bugun</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">Vaqt</th>
                <th className="p-4 font-semibold">Talaba</th>
                <th className="p-4 font-semibold">Aniqlik (AI)</th>
                <th className="p-4 font-semibold text-center">Snapshot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedRecords.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-gray-500">
                    Hali hech kim darsga kelmadi.
                  </td>
                </tr>
              ) : (
                sortedRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-blue-50/50 transition">
                    <td className="p-4 text-gray-600 font-medium">
                      {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-4 font-semibold text-gray-800">
                      {record.studentName}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        (record.confidence || 0) > 0.8 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {Math.round((record.confidence || 0) * 100)}%
                      </span>
                    </td>
                    <td className="p-4 flex justify-center">
                      <img 
                        src={record.snapshotUrl} 
                        alt="Proof" 
                        className="w-12 h-12 rounded-lg object-cover border border-gray-200 shadow-sm hover:scale-150 transition-transform origin-center cursor-zoom-in" 
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Absent List */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
         <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-red-600">Kelmaganlar Ro'yxati</h2>
        </div>
        <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {students.filter(s => !presentStudentIds.has(s.id)).map(student => (
                    <div key={student.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100 opacity-75">
                         <img src={student.photoUrl} alt={student.fullName} className="w-10 h-10 rounded-full object-cover grayscale" />
                         <span className="font-medium text-gray-700">{student.fullName}</span>
                    </div>
                ))}
                 {students.filter(s => !presentStudentIds.has(s.id)).length === 0 && (
                    <p className="text-green-600 font-medium">Hamma darsda!</p>
                 )}
            </div>
        </div>
      </div>
    </div>
  );
};
