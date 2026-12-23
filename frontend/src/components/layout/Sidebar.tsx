import { ArrowLeftRight, LayoutDashboard } from 'lucide-react';
import { NavLink } from 'react-router';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', Icon: ArrowLeftRight },
];

/** A sidebar on desktop and a row of tabs under the header on smaller screens. */
export function Sidebar() {
  return (
    <nav
      aria-label="Main"
      className="flex gap-1 border-b border-line bg-white px-2 py-2 sm:px-4 lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0 lg:px-3 lg:py-6"
    >
      {LINKS.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex min-h-11 flex-1 items-center justify-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors lg:flex-none lg:justify-start ${
              isActive ? 'bg-sky-100 text-navy-900' : 'text-muted hover:bg-canvas hover:text-ink'
            }`
          }
        >
          <Icon aria-hidden className="size-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
