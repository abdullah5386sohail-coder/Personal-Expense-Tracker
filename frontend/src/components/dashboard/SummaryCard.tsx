import type { LucideIcon } from 'lucide-react';
import { formatPKR } from '../../utils/format';

const TONES = {
  income: { icon: 'bg-teal', amount: 'text-income' },
  expense: { icon: 'bg-crimson', amount: 'text-expense' },
  balance: { icon: 'bg-indigo', amount: 'text-ink' },
};

interface SummaryCardProps {
  label: string;
  amount: number;
  tone: keyof typeof TONES;
  Icon: LucideIcon;
}

export function SummaryCard({ label, amount, tone, Icon }: SummaryCardProps) {
  const wide = tone === 'balance' ? 'max-sm:order-first max-sm:col-span-2' : '';
  return (
    <div className={`panel p-4 sm:p-5 ${wide}`}>
      <dt className="flex items-center justify-between gap-2 text-sm text-muted">
        {label}
        <span className={`grid size-9 shrink-0 place-items-center rounded-full text-white ${TONES[tone].icon}`}>
          <Icon aria-hidden className="size-4.5" />
        </span>
      </dt>
      <dd
        className={`mt-3 font-medium wrap-anywhere tabular-nums sm:text-2xl xl:text-3xl ${TONES[tone].amount} ${
          tone === 'balance' ? 'text-3xl' : 'text-lg'
        }`}
      >
        {formatPKR(amount)}
      </dd>
    </div>
  );
}
