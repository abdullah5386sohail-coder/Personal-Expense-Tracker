import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { useSession } from '../../hooks/useAuth';
import { logout } from '../../services/auth.service';
import { Brand } from './Brand';

export function Header() {
  const session = useSession();
  const [busy, setBusy] = useState(false);

  return (
    <header className="flex items-center justify-between gap-4 bg-navy-900 px-4 py-3 sm:px-6">
      <Brand />
      <div className="flex min-w-0 items-center gap-4">
        <span className="hidden truncate text-sm text-blue-100 sm:block">{session?.user.email}</span>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void logout();
          }}
          className="btn shrink-0 border border-white/25 text-white hover:bg-white/10 focus-visible:outline-white"
        >
          <LogOut aria-hidden className="size-4" />
          {busy ? 'Logging out...' : 'Log out'}
        </button>
      </div>
    </header>
  );
}
