import { Pencil, Trash2 } from 'lucide-react';
import type { Transaction } from '../../types';

export interface TransactionHandlers {
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

const BUTTON = 'grid size-9 place-items-center rounded-lg md:size-10 text-muted transition-colors';

export function TransactionActions({
  transaction,
  onEdit,
  onDelete,
}: TransactionHandlers & { transaction: Transaction }) {
  return (
    <div className="flex shrink-0 justify-end md:gap-1">
      <button
        type="button"
        aria-label={`Edit ${transaction.title}`}
        title="Edit"
        className={`${BUTTON} hover:bg-sky-100 hover:text-navy-900`}
        onClick={() => onEdit(transaction)}
      >
        <Pencil aria-hidden className="size-4" />
      </button>
      <button
        type="button"
        aria-label={`Delete ${transaction.title}`}
        title="Delete"
        className={`${BUTTON} hover:bg-expense-soft hover:text-expense`}
        onClick={() => onDelete(transaction)}
      >
        <Trash2 aria-hidden className="size-4" />
      </button>
    </div>
  );
}
