export enum InstallmentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID'
}

export enum ExpenseCategory {
  PARCELA = 'PARCELA',
  PROMISSORIA = 'PROMISSORIA',
  CONDOMINIO = 'CONDOMINIO',
  ENERGIA = 'ENERGIA',
  PLANEJADOS = 'PLANEJADOS'
}

export interface User {
  name: string;
  avatar: string;
}

export interface Installment {
  id: string;
  description: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: InstallmentStatus;
  category: ExpenseCategory;
  attachment?: string; // Base64 string of the image
  createdAt: number;
}

export interface ReceiptAnalysis {
  amount?: number;
  date?: string;
  description?: string;
}