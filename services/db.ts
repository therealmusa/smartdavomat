import { Student, AttendanceRecord } from '../types';

const STUDENTS_KEY = 'smart_davomat_students';
const RECORDS_KEY = 'smart_davomat_records';

export const db = {
  getStudents: (): Student[] => {
    try {
      const data = localStorage.getItem(STUDENTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error loading students", e);
      return [];
    }
  },

  saveStudent: (student: Student) => {
    const students = db.getStudents();
    students.push(student);
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  },

  getRecords: (): AttendanceRecord[] => {
    try {
      const data = localStorage.getItem(RECORDS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error loading records", e);
      return [];
    }
  },

  saveRecord: (record: AttendanceRecord) => {
    const records = db.getRecords();
    records.push(record);
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  },

  saveRecords: (newRecords: AttendanceRecord[]) => {
    const records = db.getRecords();
    // Prepend new records so they appear first
    const updatedRecords = [...newRecords, ...records]; 
    localStorage.setItem(RECORDS_KEY, JSON.stringify(updatedRecords));
  }
};