import { ArrowLeftRight, LayoutDashboard } from 'lucide-react';
import { NavLink } from 'react-router';
import { Brand } from './Brand';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', Icon: ArrowLeftRight },
];

/** A full-height sidebar on desktop and a tab bar at the bottom of smaller screens. */
export function Sidebar() {
  return (
    <aside className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-0 lg:bg-navy-900 lg:px-4 lg:py-5">
      <div className="mb-8 hidden px-2 lg:block">
        <Brand nameOnly />
      </div>
      <nav aria-label="Main" className="flex gap-1 p-1.5 lg:flex-col lg:p-0">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-h-13 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold transition-colors lg:min-h-12 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:text-sm lg:focus-visible:outline-mint ${
                isActive
                  ? 'bg-sky-100 text-navy-900 lg:bg-white/12 lg:text-white lg:[&>svg]:text-mint'
                  : 'text-muted hover:text-ink lg:text-blue-100/80 lg:hover:bg-white/5 lg:hover:text-white'
              }`
            }
          >
            <Icon aria-hidden className="size-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
