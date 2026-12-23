import { useState, type ReactNode } from 'react';
import { errorMessage } from '../../services/api';
import { ErrorMessage } from './ErrorMessage';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  busyLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
  children: ReactNode;
}

/** Runs `onConfirm` only after the user confirms, and shows its error if it fails. */
export function ConfirmDialog({ title, confirmLabel, busyLabel, onConfirm, onClose, children }: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const confirm = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await onConfirm();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={title} busy={busy} onClose={onClose}>
      <div className="space-y-5">
        <div className="wrap-anywhere text-muted">{children}</div>
        {error && <ErrorMessage message={error} />}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-danger" disabled={busy} onClick={confirm}>
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
