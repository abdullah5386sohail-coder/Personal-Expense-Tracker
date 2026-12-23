export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'] as const;
export const TRANSACTION_TYPES = ['Income', 'Expense'] as const;

export type Category = (typeof CATEGORIES)[number];
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export interface TransactionInput {
  title: string;
  amount: number;
  category: Category;
  date: string; // YYYY-MM-DD
  type: TransactionType;
}

export interface Transaction extends TransactionInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface Summary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}
