import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { LoadingState } from '../components/common/LoadingState';
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { CategoryFilter } from '../components/transactions/CategoryFilter';
import { TransactionList } from '../components/transactions/TransactionList';
import { useFetch } from '../hooks/useFetch';
import { getSummary, listTransactions } from '../services/transaction.service';
import type { Category } from '../types';

const RECENT_COUNT = 5;

export function DashboardPage() {
  const [category, setCategory] = useState<Category | null>(null);
  const summary = useFetch(getSummary);
  const recent = useFetch(
    useCallback((signal: AbortSignal) => listTransactions({ category, limit: RECENT_COUNT }, signal), [category]),
  );

  return (
    <>
      <title>Dashboard | Gutech Personal Expense Tracker</title>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>

      <section aria-label="Summary" className="mb-8">
        {summary.error && <ErrorMessage message={summary.error} onRetry={summary.reload} />}
        {summary.loading && <LoadingState />}
        {summary.data && (
          <dl className="grid gap-4 sm:grid-cols-3">
            <SummaryCard label="Total Income" amount={summary.data.totalIncome} tone="income" Icon={TrendingUp} />
            <SummaryCard label="Total Expense" amount={summary.data.totalExpense} tone="expense" Icon={TrendingDown} />
            <SummaryCard label="Balance" amount={summary.data.balance} tone="balance" Icon={Wallet} />
          </dl>
        )}
      </section>

      <section aria-labelledby="recent-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="recent-heading" className="text-lg font-semibold">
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
        {recent.loading && <LoadingState />}
        {recent.data && (
          <div className="panel">
            {recent.data.length > 0 ? (
              <TransactionList transactions={recent.data} />
            ) : (
              <EmptyState title={category ? `No ${category} transactions` : 'No transactions yet'}>
                {!category && (
                  <Link to="/transactions" className="btn-primary">
                    Go to Transactions to add one
                  </Link>
                )}
              </EmptyState>
            )}
          </div>
        )}
      </section>
    </>
  );
}
