import type { Transaction } from '../../types';
import { formatPKR } from '../../utils/format';

export function Amount({ transaction: { amount, type } }: { transaction: Transaction }) {
  const income = type === 'Income';
  return (
    <span className={`font-bold whitespace-nowrap tabular-nums ${income ? 'text-income' : 'text-expense'}`}>
      {income ? '+' : '-'}
      {formatPKR(amount)}
    </span>
  );
}
