import { ArrowLeftRight } from 'lucide-react';

export function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <ArrowLeftRight aria-hidden strokeWidth={2.5} className="size-6 shrink-0 text-accent" />
      <span className="leading-tight">
        <span className="block text-lg font-semibold tracking-[0.12em] uppercase">
          Gu<span className="text-accent">tech</span>
        </span>
        <span className="block text-xs text-muted">Personal Expense Tracker</span>
      </span>
    </div>
  );
}
