import { ReceiptText } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
      <span className="mb-1 grid size-14 place-items-center rounded-2xl bg-sky-100 text-navy-700">
        <ReceiptText aria-hidden className="size-7" />
      </span>
      <p className="text-lg font-semibold">{title}</p>
      {children}
    </div>
  );
}
