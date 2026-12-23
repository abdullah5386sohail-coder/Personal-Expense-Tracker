import type { Transaction } from '../../types';
import { formatDate } from '../../utils/format';
import { Amount } from './Amount';
import { CategoryTag } from './CategoryTag';
import { TransactionActions, type TransactionHandlers } from './TransactionActions';

/** One transaction on small screens. */
export function TransactionCard({ transaction, handlers }: { transaction: Transaction; handlers?: TransactionHandlers }) {
  const { title, category, date, type } = transaction;
  return (
    <li className="px-4 py-3.5 even:bg-white/[0.03]">
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <p className="min-w-0 font-medium wrap-anywhere">{title}</p>
        <Amount transaction={transaction} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <CategoryTag category={category} />
          <span>{type}</span>
          <span className="whitespace-nowrap">{formatDate(date)}</span>
        </div>
        {handlers && <TransactionActions transaction={transaction} {...handlers} />}
      </div>
    </li>
  );
}
