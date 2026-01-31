
export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT'
}

export interface Student {
  id: string;
  name: string;
  institution: string;
  parentName: string;
  parentProfession: string;
  parentMobile: string;
  studentMobile: string;
  email: string;
  monthlyFee: number;
  paymentStatus: 'Paid' | 'Unpaid';
  classId: string;
}

export interface AttendanceRecord {
  date: string;
  presentIds: string[];
  classId: string;
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  studentData?: Student;
}

export interface GeminiAttendanceResponse {
  classId: string;
  rollNumbers: string[];
}
