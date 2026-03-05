
export interface Client {
  id: string;
  name: string;
  dni: string;
  address: string;
  phone: string;
  createdAt: number;
}

export interface Loan {
  id: string;
  clientId: string;
  amountGiven: number;
  amountToReturn: number;
  remainingAmount: number;
  termDays: number;
  dailyQuota: number;
  startDate: number;
  status: 'active' | 'completed' | 'deleted';
  lastPaymentDate?: number;
}

export interface Payment {
  id: string;
  loanId: string;
  amount: number;
  date: number;
  status: 'paid' | 'not_paid';
  note?: string;
}

export type View = 'new' | 'collect' | 'clients' | 'dashboard' | 'history' | 'trash';
