/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'student' | 'officer' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  status: 'active' | 'blocked';
}

export interface Department {
  id: string;
  code: string; // e.g., 'CS', 'EE', 'ME'
  name: string;
  description: string;
  hodName: string;
  hodEmail: string;
  establishedYear: number;
  totalSeats: number;
}

export interface Course {
  id: string;
  departmentId: string;
  code: string; // e.g., 'BTECH-CS', 'MTECH-CS'
  name: string;
  durationYears: number;
  eligibility: string;
  annualFee: number;
  totalSeats: number;
  availableSeats: number;
}

export interface Application {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  departmentId: string;
  status: 'draft' | 'submitted' | 'under_review' | 'correction_requested' | 'approved' | 'rejected';
  
  // Personal Info
  fullName: string;
  phone: string;
  dob: string;
  gender: string;
  guardianName: string;
  guardianPhone: string;
  address: string;
  
  // Academic Info
  highSchoolBoard: string;
  highSchoolYear: number;
  highSchoolPercentage: number;
  seniorSchoolBoard: string;
  seniorSchoolYear: number;
  seniorSchoolPercentage: number;
  entranceExamScore?: number; // Optional SAT/JEE Score
  
  // Uploaded Files (stored as base64 or paths)
  photoUrl?: string;
  signatureUrl?: string;
  highSchoolMarkssheetUrl?: string;
  seniorSchoolMarkssheetUrl?: string;
  idProofUrl?: string;
  
  correctionNotes?: string;
  admissionLetterUrl?: string;
  feePaid: boolean;
  paymentId?: string;
  submittedAt?: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  applicationId: string;
  studentId: string;
  studentName: string;
  amount: number;
  status: 'pending' | 'success' | 'failed';
  paymentMethod: string;
  transactionId: string;
  createdAt: string;
}

export interface Faculty {
  id: string;
  name: string;
  departmentId: string;
  designation: string; // e.g., 'Professor', 'Assistant Professor'
  qualification: string;
  email: string;
  photoUrl?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'admission' | 'academic' | 'event' | 'general';
  publishDate: string;
  isImportant: boolean;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  photoUrl?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  course: string;
  yearOfGraduation: number;
  feedback: string;
  rating: number;
  photoUrl?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: string;
  replied: boolean;
  replyMessage?: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}
