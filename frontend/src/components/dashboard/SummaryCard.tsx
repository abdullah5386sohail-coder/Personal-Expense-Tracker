import type { LucideIcon } from 'lucide-react';
import { formatPKR } from '../../utils/format';

const TONES = {
  income: { icon: 'bg-income-soft text-income', amount: 'text-income' },
  expense: { icon: 'bg-expense-soft text-expense', amount: 'text-expense' },
  balance: { icon: 'bg-sky-100 text-navy-700', amount: 'text-navy-900' },
};

interface SummaryCardProps {
  label: string;
  amount: number;
  tone: keyof typeof TONES;
  Icon: LucideIcon;
}

export function SummaryCard({ label, amount, tone, Icon }: SummaryCardProps) {
  return (
    <div className="panel p-5">
      <dt className="flex items-center justify-between gap-3 text-sm font-medium text-muted">
        {label}
        <span className={`grid size-9 place-items-center rounded-lg ${TONES[tone].icon}`}>
          <Icon aria-hidden className="size-5" />
        </span>
      </dt>
      <dd className={`mt-3 text-2xl font-semibold wrap-anywhere tabular-nums ${TONES[tone].amount}`}>
        {formatPKR(amount)}
      </dd>
    </div>
  );
}
