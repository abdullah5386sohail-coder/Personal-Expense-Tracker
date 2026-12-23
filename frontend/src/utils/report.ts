import { CATEGORIES, type Transaction } from '../types';

const MONTHS = 6;

/** Adds in paisa, so that decimals stay exact. */
const sum = (transactions: Transaction[]) =>
  transactions.reduce((total, t) => total + Math.round(t.amount * 100), 0) / 100;

const ofType = (transactions: Transaction[], type: Transaction['type']) => transactions.filter((t) => t.type === type);

/** Income, expense and balance of each of the last six months, oldest first, ending with the current month. */
export function monthlyTotals(transactions: Transaction[], now = new Date()) {
  return Array.from({ length: MONTHS }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1 - i), 1);
    const prefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-`;
    const inMonth = transactions.filter((t) => t.date.startsWith(prefix));
    const income = sum(ofType(inMonth, 'Income'));
    const expense = sum(ofType(inMonth, 'Expense'));
    return {
      label: month.toLocaleDateString('en-US', { month: 'short' }),
      name: month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
      income,
      expense,
      balance: Math.round((income - expense) * 100) / 100,
    };
  });
}

/** Everything spent so far in each category. */
export function spendingByCategory(transactions: Transaction[]) {
  const expenses = ofType(transactions, 'Expense');
  return CATEGORIES.map((category) => ({ category, total: sum(expenses.filter((t) => t.category === category)) }));
}
