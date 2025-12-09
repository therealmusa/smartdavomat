export interface Student {
  id: string;
  fullName: string;
  photoUrl: string; // Base64 string of the reference photo
  registeredAt: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  timestamp: number;
  confidence: number;
  snapshotUrl: string; // The photo taken during attendance
}

export type ViewState = 'register' | 'scan' | 'report';
