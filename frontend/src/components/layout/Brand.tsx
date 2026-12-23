import { ChartNoAxesColumn } from 'lucide-react';

export function Brand({ nameOnly }: { nameOnly?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-navy-950">
        <ChartNoAxesColumn aria-hidden strokeWidth={2.75} className="size-6" />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-lg font-bold tracking-tight text-white">Gutech</span>
        {!nameOnly && <span className="block text-xs text-blue-100/80">Personal Expense Tracker</span>}
      </span>
    </div>
  );
}
