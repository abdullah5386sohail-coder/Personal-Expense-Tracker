import { CreditCard, House } from 'lucide-react';
import { NavLink } from 'react-router';
import { useSession } from '../../hooks/useAuth';
import { Brand } from './Brand';
import { LogoutButton } from './LogoutButton';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', Icon: House },
  { to: '/transactions', label: 'Transactions', Icon: CreditCard },
];

const ITEM =
  'flex flex-1 flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium transition-colors min-h-13 lg:min-h-11 lg:w-full lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:text-sm';
const IDLE = 'text-ink hover:bg-raised';

/** Account, navigation and logo on desktop; a tab bar at the bottom of smaller screens. */
export function Sidebar() {
  const email = useSession()?.user.email ?? '';
  return (
    <aside className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-shell pb-[env(safe-area-inset-bottom)] lg:static lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:border-0 lg:py-6 lg:pl-4">
      <div className="mb-8 hidden flex-col items-center gap-3 lg:flex">
        <span
          aria-hidden
          className="grid size-16 place-items-center rounded-full bg-indigo text-2xl font-semibold text-white uppercase ring-2 ring-accent ring-offset-4 ring-offset-shell"
        >
          {email.charAt(0)}
        </span>
        <span className="mt-1 w-full truncate text-center text-sm" title={email}>
          {email}
        </span>
      </div>
      <nav aria-label="Main" className="flex gap-1 p-1.5 lg:flex-col lg:p-0">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `${ITEM} ${isActive ? 'bg-raised text-accent' : IDLE}`}>
            <Icon aria-hidden className="size-5" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-1 hidden flex-1 flex-col justify-between lg:flex">
        <LogoutButton className={`${ITEM} ${IDLE}`} />
        <div className="px-2">
          <Brand />
        </div>
      </div>
    </aside>
  );
}
