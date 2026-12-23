import type { TransactionType } from '../../types';

export function TypeBadge({ type }: { type: TransactionType }) {
  const color = type === 'Income' ? 'bg-income-soft text-income' : 'bg-expense-soft text-expense';
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>{type}</span>;
}
