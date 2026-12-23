import { Plus, Search } from 'lucide-react';
import { useCallback, useState } from 'react';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { LoadingState } from '../components/common/LoadingState';
import { SuccessMessage } from '../components/common/SuccessMessage';
import { PageHeading } from '../components/layout/PageHeading';
import { CategoryFilter } from '../components/transactions/CategoryFilter';
import { TransactionForm } from '../components/transactions/TransactionForm';
import { TransactionList } from '../components/transactions/TransactionList';
import { useFetch } from '../hooks/useFetch';
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '../services/transaction.service';
import type { Category, Transaction, TransactionInput } from '../types';
import { formatPKR } from '../utils/format';

type OpenDialog = { kind: 'add' } | { kind: 'edit' | 'delete'; transaction: Transaction } | null;

export function TransactionsPage() {
  const [category, setCategory] = useState<Category | null>(null);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { data, error, loading, reload } = useFetch(
    useCallback((signal: AbortSignal) => listTransactions({ category }, signal), [category]),
  );

  const term = search.trim().toLowerCase();
  const shown = data?.filter((t) => t.title.toLowerCase().includes(term));

  const closeDialog = () => setDialog(null);
  const dismissSuccess = useCallback(() => setSuccess(null), []);

  /** After any successful change: close the dialog, confirm it and fetch the list again. */
  const finish = (message: string) => {
    closeDialog();
    setSuccess(message);
    reload();
  };

  const save = async (values: TransactionInput) => {
    if (dialog?.kind === 'edit') {
      await updateTransaction(dialog.transaction.id, values);
      finish(`"${values.title}" was updated.`);
    } else {
      await createTransaction(values);
      finish(`"${values.title}" was added.`);
    }
  };

  return (
    <>
      <title>Transactions | Gutech Personal Expense Tracker</title>
      <PageHeading
        title="Transactions"
        action={
          <button type="button" className="btn-primary" onClick={() => setDialog({ kind: 'add' })}>
            <Plus aria-hidden className="size-4" />
            Add transaction
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <CategoryFilter value={category} onChange={setCategory} />
        <div className="relative w-full sm:w-64">
          <Search aria-hidden className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-muted" />
          <input
            type="search"
            aria-label="Search by title"
            placeholder="Search by title"
            className="field pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={reload} />}
      {loading && !data && <LoadingState />}
      {shown && (
        <div className={`panel overflow-hidden ${loading ? 'opacity-60' : ''}`} aria-busy={loading}>
          {shown.length > 0 ? (
            <TransactionList
              transactions={shown}
              handlers={{
                onEdit: (transaction) => setDialog({ kind: 'edit', transaction }),
                onDelete: (transaction) => setDialog({ kind: 'delete', transaction }),
              }}
            />
          ) : (
            <EmptyState title={term ? `Nothing matches "${search.trim()}"` : category ? `No ${category} transactions` : 'No transactions yet'}>
              <p className="text-sm text-muted">
                {term
                  ? 'Check the spelling, or search in all categories.'
                  : category
                  ? 'Choose another category, or add a transaction.'
                  : 'Add your first income or expense to get started.'}
              </p>
            </EmptyState>
          )}
        </div>
      )}

      {(dialog?.kind === 'add' || dialog?.kind === 'edit') && (
        <TransactionForm
          transaction={dialog.kind === 'edit' ? dialog.transaction : undefined}
          onSave={save}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete transaction?"
          confirmLabel="Delete"
          busyLabel="Deleting..."
          onClose={closeDialog}
          onConfirm={async () => {
            await deleteTransaction(dialog.transaction.id);
            finish(`"${dialog.transaction.title}" was deleted.`);
          }}
        >
          "{dialog.transaction.title}" ({formatPKR(dialog.transaction.amount)}) will be permanently deleted.
        </ConfirmDialog>
      )}
      {success && <SuccessMessage key={success} message={success} onDismiss={dismissSuccess} />}
    </>
  );
}
