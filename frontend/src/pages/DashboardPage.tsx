import { Plus, TrendingDown, TrendingUp } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { LoadingState } from '../components/common/LoadingState';
import { SuccessMessage } from '../components/common/SuccessMessage';
import { BalanceCard } from '../components/dashboard/BalanceCard';
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { PageHeading } from '../components/layout/PageHeading';
import { CategoryFilter } from '../components/transactions/CategoryFilter';
import { TransactionForm } from '../components/transactions/TransactionForm';
import { TransactionList } from '../components/transactions/TransactionList';
import { useFetch } from '../hooks/useFetch';
import { createTransaction, getSummary, listTransactions } from '../services/transaction.service';
import type { Category, TransactionInput } from '../types';

const RECENT_COUNT = 5;

export function DashboardPage() {
  const [category, setCategory] = useState<Category | null>(null);
  const [adding, setAdding] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const dismissSuccess = useCallback(() => setSuccess(null), []);
  const summary = useFetch(getSummary);
  const recent = useFetch(
    useCallback((signal: AbortSignal) => listTransactions({ category, limit: RECENT_COUNT }, signal), [category]),
  );

  const add = async (values: TransactionInput) => {
    await createTransaction(values);
    setAdding(false);
    setSuccess(`"${values.title}" was added.`);
    summary.reload();
    recent.reload();
  };

  const addButton = (
    <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
      <Plus aria-hidden className="size-4" />
      Add transaction
    </button>
  );

  return (
    <>
      <title>Dashboard | Gutech Personal Expense Tracker</title>
      <PageHeading title="Dashboard" subtitle="Your money at a glance." action={addButton} />

      <section aria-label="Summary" className="mb-8">
        {summary.error && <ErrorMessage message={summary.error} onRetry={summary.reload} />}
        {summary.loading && !summary.data && <LoadingState />}
        {summary.data && (
          <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[1.5fr_1fr_1fr]">
            <SummaryCard label="Total Income" amount={summary.data.totalIncome} tone="income" Icon={TrendingUp} />
            <SummaryCard label="Total Expense" amount={summary.data.totalExpense} tone="expense" Icon={TrendingDown} />
            <BalanceCard summary={summary.data} />
          </dl>
        )}
      </section>

      <section aria-labelledby="recent-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="recent-heading" className="text-xl font-bold">
            Recent transactions
          </h2>
          <Link to="/transactions" className="py-2 text-sm font-semibold text-accent underline">
            View all
          </Link>
        </div>
        <div className="mb-4">
          <CategoryFilter value={category} onChange={setCategory} />
        </div>
        {recent.error && <ErrorMessage message={recent.error} onRetry={recent.reload} />}
        {recent.loading && !recent.data && <LoadingState />}
        {recent.data && (
          <div className="panel">
            {recent.data.length > 0 ? (
              <TransactionList transactions={recent.data} />
            ) : (
              <EmptyState title={category ? `No ${category} transactions` : 'No transactions yet'}>
                {!category && <p className="text-muted">Add your first income or expense to get started.</p>}
              </EmptyState>
            )}
          </div>
        )}
      </section>

      {adding && <TransactionForm onSave={add} onClose={() => setAdding(false)} />}
      {success && <SuccessMessage key={success} message={success} onDismiss={dismissSuccess} />}
    </>
  );
}
