import type { Transaction } from '../../types';
import { formatDate } from '../../utils/format';
import { Amount } from './Amount';
import { TransactionActions, type TransactionHandlers } from './TransactionActions';

/** One transaction on small screens. */
export function TransactionCard({ transaction, handlers }: { transaction: Transaction; handlers?: TransactionHandlers }) {
  const { title, category, date, type } = transaction;
  return (
    <li className="px-4 py-3">
      <div className="flex items-start justify-between gap-4">
        <p className="min-w-0 font-medium wrap-anywhere">{title}</p>
        <Amount transaction={transaction} />
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <p className="text-sm text-muted">
          {type} · {category} · {formatDate(date)}
        </p>
        {handlers && <TransactionActions transaction={transaction} {...handlers} />}
      </div>
    </li>
  );
}
