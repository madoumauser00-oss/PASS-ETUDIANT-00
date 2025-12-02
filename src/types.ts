
export const UserRole = {
  ROOT: 'ROOT',
  ADMIN: 'ADMIN',
  PHARMACY: 'PHARMACY',
  AGENT: 'AGENT',
  COMPTA: 'COMPTA',
  VIEWER: 'VIEWER'
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface SystemUser extends User {
  lastSignIn: string | null;
  createdAt: string;
  bannedUntil: string | null;
}

export interface University {
  id: string; 
  name: string;
  departments: string[];
}

export interface Consumption {
  id: string; 
  date: string; 
  amount: number;
  pharmacyName: string; 
  studentId?: string;
  ownerUid?: string;
}

export interface Student {
  id: string;
  fullName: string; 
  email: string;
  phone: string;
  universityId: string; 
  universityName?: string; 
  department: string;
  matricule: string;
  transactionId: string; 
  cnamgsFile: string | null; 
  registrationDate: string; 
  isBlocked: boolean; 
  consumptions: Consumption[]; 
}

export interface FinancialRecord {
  id: string; 
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  reason: string;
  date: string;
  category?: string;
}

export interface DashboardStats {
  totalStudents: number;
  balance: number;
  totalConsumed: number;
  totalIncome: number;
}

export interface ExpenseCategory {
  id: string;
  label: string;
  created_at: string;
}
