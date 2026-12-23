import type { ReactNode } from 'react';

export function PageHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <h1 className="text-2xl font-medium">{title}</h1>
      {action}
    </div>
  );
}
