import { CircleCheck, X } from 'lucide-react';
import { useEffect } from 'react';

const VISIBLE_MS = 5000;

export function SuccessMessage({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="fixed inset-x-4 bottom-24 z-20 lg:bottom-6 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-teal bg-raised py-1 pr-1 pl-4 text-sm text-ink shadow-xl">
      <CircleCheck aria-hidden className="size-5 shrink-0 text-accent" />
      <p role="status" className="min-w-0 flex-1 wrap-anywhere">
        {message}
      </p>
      <button type="button" aria-label="Dismiss" className="grid size-11 place-items-center" onClick={onDismiss}>
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}
