import type { Summary } from '../../types';
import { formatPKR } from '../../utils/format';

/** The main figure of the dashboard, with a bar showing how much of the income is spent. */
export function BalanceCard({ summary: { totalIncome, totalExpense, balance } }: { summary: Summary }) {
  const spent = totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : null;
  return (
    <div className="order-first col-span-2 flex flex-col justify-between gap-6 rounded-2xl bg-navy-900 p-5 text-white shadow-panel sm:p-6 lg:col-span-1">
      <dt className="font-semibold text-blue-100">Balance</dt>
      <dd className="-mt-4 text-3xl font-bold tracking-tight wrap-anywhere tabular-nums sm:text-4xl">
        {formatPKR(balance)}
      </dd>
      <dd className="text-sm text-blue-100">
        <div aria-hidden className="mb-2.5 h-2 overflow-hidden rounded-full bg-white/15">
          <div
            className={`h-full rounded-full ${balance < 0 ? 'bg-red-400' : 'bg-mint'}`}
            style={{ width: `${Math.min(spent ?? 0, 100)}%` }}
          />
        </div>
        {spent === null ? 'No income recorded yet' : `${spent.toLocaleString('en-US')}% of income spent`}
      </dd>
    </div>
  );
}
