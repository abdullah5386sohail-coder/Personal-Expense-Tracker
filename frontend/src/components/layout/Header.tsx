import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { useSession } from '../../hooks/useAuth';
import { logout } from '../../services/auth.service';
import { Brand } from './Brand';

/** Application name and account controls. On desktop the logo sits in the sidebar instead. */
export function Header() {
  const email = useSession()?.user.email ?? '';
  const [busy, setBusy] = useState(false);

  return (
    <header className="flex min-h-18 items-center justify-between gap-4 bg-navy-900 px-4 sm:px-6 lg:border-b lg:border-line lg:bg-white lg:px-10">
      <div className="min-w-0 lg:hidden">
        <Brand />
      </div>
      <p className="hidden font-semibold text-muted lg:block">Personal Expense Tracker</p>

      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden
          className="hidden size-9 shrink-0 place-items-center rounded-full bg-sky-100 font-bold text-navy-800 uppercase sm:grid"
        >
          {email.charAt(0)}
        </span>
        <span className="hidden truncate text-sm font-medium text-white sm:block lg:text-ink">{email}</span>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void logout();
          }}
          className="btn shrink-0 border border-white/25 px-3 text-white hover:bg-white/10 max-lg:focus-visible:outline-white lg:border-line lg:text-ink lg:hover:bg-canvas"
        >
          <LogOut aria-hidden className="size-4" />
          {busy ? 'Logging out...' : 'Log out'}
        </button>
      </div>
    </header>
  );
}
