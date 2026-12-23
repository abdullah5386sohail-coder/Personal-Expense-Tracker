import { ReceiptText } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <ReceiptText aria-hidden className="size-8 text-navy-700" />
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  );
}
