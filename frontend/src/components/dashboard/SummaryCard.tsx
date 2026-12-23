import type { LucideIcon } from 'lucide-react';
import { formatPKR } from '../../utils/format';

const TONES = {
  income: { icon: 'bg-income-soft text-income', amount: 'text-income' },
  expense: { icon: 'bg-expense-soft text-expense', amount: 'text-expense' },
};

interface SummaryCardProps {
  label: string;
  amount: number;
  tone: keyof typeof TONES;
  Icon: LucideIcon;
}

export function SummaryCard({ label, amount, tone, Icon }: SummaryCardProps) {
  return (
    <div className="panel flex flex-col justify-between gap-4 p-4 sm:p-6">
      <dt className="flex flex-col items-start gap-3 text-sm font-semibold text-muted sm:text-base">
        <span className={`grid size-10 place-items-center rounded-xl ${TONES[tone].icon}`}>
          <Icon aria-hidden className="size-5" />
        </span>
        {label}
      </dt>
      <dd className={`text-lg font-bold tracking-tight wrap-anywhere tabular-nums sm:text-2xl ${TONES[tone].amount}`}>
        {formatPKR(amount)}
      </dd>
    </div>
  );
}
