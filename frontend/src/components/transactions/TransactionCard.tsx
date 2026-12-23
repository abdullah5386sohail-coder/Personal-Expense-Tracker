import type { Transaction } from '../../types';
import { formatDate } from '../../utils/format';
import { Amount } from './Amount';
import { CategoryIcon } from './CategoryIcon';
import { TransactionActions, type TransactionHandlers } from './TransactionActions';

/** One transaction on small screens. */
export function TransactionCard({ transaction, handlers }: { transaction: Transaction; handlers?: TransactionHandlers }) {
  const { title, category, date, type } = transaction;
  return (
    <li className="flex gap-3 px-4 py-3.5">
      <CategoryIcon category={category} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4">
          <p className="min-w-0 font-semibold wrap-anywhere">{title}</p>
          <Amount transaction={transaction} />
        </div>
        <div className="flex items-center justify-between gap-1">
          <p className="text-sm text-muted">
            {type} · {category} · <span className="whitespace-nowrap">{formatDate(date)}</span>
          </p>
          {handlers && <TransactionActions transaction={transaction} {...handlers} />}
        </div>
      </div>
    </li>
  );
}
