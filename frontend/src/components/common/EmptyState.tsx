import { ReceiptText } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
      <span className="mb-1 grid size-14 place-items-center rounded-full bg-indigo text-white">
        <ReceiptText aria-hidden className="size-7" />
      </span>
      <p className="text-lg font-medium">{title}</p>
      {children}
    </div>
  );
}
