import { ChartNoAxesColumn } from 'lucide-react';

export function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/10 text-teal-300">
        <ChartNoAxesColumn aria-hidden className="size-6" />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block font-semibold text-white">Gutech</span>
        <span className="block text-sm text-blue-100">Personal Expense Tracker</span>
      </span>
    </div>
  );
}
