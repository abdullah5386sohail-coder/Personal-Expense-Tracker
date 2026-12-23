import { X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  title: string;
  /** Prevents closing with Escape while a request is running. */
  busy: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Built on <dialog>, which traps focus, handles Escape and restores focus when closed. */
export function Modal({ title, busy, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl rounded-xl border border-line bg-panel p-5 text-ink shadow-2xl backdrop:bg-black/70 sm:p-7"
    >
      <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-4">
        <h2 id={titleId} className="text-xl font-medium">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          disabled={busy}
          onClick={onClose}
          className="-m-2 grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
