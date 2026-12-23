import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { logout } from '../../services/auth.service';

export function LogoutButton({ className }: { className: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        void logout();
      }}
      className={className}
    >
      <LogOut aria-hidden className="size-5" />
      {busy ? 'Logging out...' : 'Log out'}
    </button>
  );
}
