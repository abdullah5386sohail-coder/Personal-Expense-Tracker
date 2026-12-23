import type { Transaction } from '../../types';
import { formatDate } from '../../utils/format';
import { Amount } from './Amount';
import { CategoryIcon } from './CategoryIcon';
import { TransactionActions, type TransactionHandlers } from './TransactionActions';
import { TransactionCard } from './TransactionCard';
import { TypeBadge } from './TypeBadge';

interface TransactionListProps {
  transactions: Transaction[];
  /** Omit for a read-only list. */
  handlers?: TransactionHandlers;
}

const CELL = 'px-5 py-3';

/** A table from tablet size up, cards below. */
export function TransactionList({ transactions, handlers }: TransactionListProps) {
  return (
    <>
      <ul className="divide-y divide-line md:hidden">
        {transactions.map((t) => (
          <TransactionCard key={t.id} transaction={t} handlers={handlers} />
        ))}
      </ul>

      <table className="hidden w-full text-left text-sm md:table">
        <thead className="border-b border-line bg-canvas/60 text-muted">
          <tr>
            <th scope="col" className={`${CELL} font-medium`}>Title</th>
            <th scope="col" className={`${CELL} font-medium`}>Category</th>
            <th scope="col" className={`${CELL} font-medium`}>Date</th>
            <th scope="col" className={`${CELL} font-medium`}>Type</th>
            <th scope="col" className={`${CELL} text-right font-medium`}>Amount</th>
            {handlers && (
              <th scope="col" className={CELL}>
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {transactions.map((t) => (
            <tr key={t.id} className="transition-colors hover:bg-canvas/60">
              <td className={CELL}>
                <div className="flex items-center gap-3.5">
                  <CategoryIcon category={t.category} />
                  <span className="text-base font-semibold wrap-anywhere">{t.title}</span>
                </div>
              </td>
              <td className={CELL}>{t.category}</td>
              <td className={`${CELL} whitespace-nowrap text-muted`}>{formatDate(t.date)}</td>
              <td className={CELL}>
                <TypeBadge type={t.type} />
              </td>
              <td className={`${CELL} text-right text-base`}>
                <Amount transaction={t} />
              </td>
              {handlers && (
                <td className={CELL}>
                  <TransactionActions transaction={t} {...handlers} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
