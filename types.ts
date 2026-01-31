
export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT',
  SUPER_ADMIN = 'SUPER_ADMIN'
}

export interface SchoolClass {
  id: string;
  name: string;
  level: 'School' | 'College' | 'Undergraduate' | 'Other';
}

export interface Student {
  id: string; // Structured: C{class}{dept}{roll}
  name: string;
  institution: string;
  parentName: string;
  parentProfession: string;
  parentMobile: string; // Mandatory 11 digits
  studentMobile: string; // Mandatory 11 digits
  email: string;
  monthlyFee: number;
  paymentStatus: 'Paid' | 'Unpaid';
  paymentDate?: string; // Date of payment
  classId: string;
  department: string; // S, A, C etc.
  isVerifiedByAdmin: boolean;
}

export interface AttendanceRecord {
  date: string;
  presentIds: string[];
  classId: string;
}

export interface UserAccount {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  isEmailVerified: boolean;
  isAdminApproved?: boolean; // New: For managers awaiting approval
  fullName?: string; // For Admin Profile
  studentData?: Student;
}

export interface GeminiAttendanceResponse {
  classId: string;
  rollNumbers: string[];
}
