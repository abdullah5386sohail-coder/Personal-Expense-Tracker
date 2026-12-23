import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { LoadingState } from '../components/common/LoadingState';
import { Panel } from '../components/common/Panel';
import { SuccessMessage } from '../components/common/SuccessMessage';
import { MonthlySummary } from '../components/dashboard/MonthlySummary';
import { QuickAccess } from '../components/dashboard/QuickAccess';
import { Report } from '../components/dashboard/Report';
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { PageHeading } from '../components/layout/PageHeading';
import { CategoryFilter } from '../components/transactions/CategoryFilter';
import { TransactionForm } from '../components/transactions/TransactionForm';
import { TransactionList } from '../components/transactions/TransactionList';
import { useFetch } from '../hooks/useFetch';
import { createTransaction, getSummary, listTransactions } from '../services/transaction.service';
import type { Category, TransactionInput, TransactionType } from '../types';

const RECENT_COUNT = 5;
const loadAll = (signal: AbortSignal) => listTransactions({ category: null }, signal);

export function DashboardPage() {
  const [category, setCategory] = useState<Category | null>(null);
  const [adding, setAdding] = useState<TransactionType | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const dismissSuccess = useCallback(() => setSuccess(null), []);
  const summary = useFetch(getSummary);
  const all = useFetch(loadAll);
  const recent = useFetch(
    useCallback((signal: AbortSignal) => listTransactions({ category, limit: RECENT_COUNT }, signal), [category]),
  );

  const add = async (values: TransactionInput) => {
    await createTransaction(values);
    setAdding(null);
    setSuccess(`"${values.title}" was added.`);
    summary.reload();
    all.reload();
    recent.reload();
  };

  return (
    <>
      <title>Dashboard | Gutech Personal Expense Tracker</title>
      <PageHeading title="Dashboard" />

      <div className="space-y-4">
        <section aria-label="Summary">
          {summary.error && <ErrorMessage message={summary.error} onRetry={summary.reload} />}
          {summary.loading && !summary.data && <LoadingState />}
          {summary.data && (
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              <SummaryCard label="Total Income" amount={summary.data.totalIncome} tone="income" Icon={TrendingUp} />
              <SummaryCard label="Total Expense" amount={summary.data.totalExpense} tone="expense" Icon={TrendingDown} />
              <SummaryCard label="Balance" amount={summary.data.balance} tone="balance" Icon={Wallet} />
            </dl>
          )}
        </section>

        <QuickAccess onAdd={setAdding} />

        {all.error && <ErrorMessage message={all.error} onRetry={all.reload} />}
        {all.data && all.data.length > 0 && (
          <>
            <Report transactions={all.data} />
            <MonthlySummary transactions={all.data} />
          </>
        )}

        <Panel
          title="Recent Transactions"
          action={
            <Link to="/transactions" className="py-2 text-sm font-medium text-accent hover:underline">
              View all
            </Link>
          }
        >
          <div className="border-b border-line p-4 sm:px-5">
            <CategoryFilter value={category} onChange={setCategory} />
          </div>
          {recent.error && (
            <div className="p-4">
              <ErrorMessage message={recent.error} onRetry={recent.reload} />
            </div>
          )}
          {recent.loading && !recent.data && <LoadingState />}
          {recent.data &&
            (recent.data.length > 0 ? (
              <TransactionList transactions={recent.data} />
            ) : (
              <EmptyState title={category ? `No ${category} transactions` : 'No transactions yet'}>
                {!category && <p className="text-muted">Add your first income or expense to get started.</p>}
              </EmptyState>
            ))}
        </Panel>
      </div>

      {adding && <TransactionForm defaultType={adding} onSave={add} onClose={() => setAdding(null)} />}
      {success && <SuccessMessage key={success} message={success} onDismiss={dismissSuccess} />}
    </>
  );
}
