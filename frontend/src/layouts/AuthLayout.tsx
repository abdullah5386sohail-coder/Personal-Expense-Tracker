import { ChartPie, ListFilter, Wallet } from 'lucide-react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { LoadingState } from '../components/common/LoadingState';
import { Brand } from '../components/layout/Brand';
import { useSession } from '../hooks/useAuth';

const POINTS = [
  { Icon: Wallet, text: 'Record income and expenses in rupees' },
  { Icon: ChartPie, text: 'See what you earned, spent and have left' },
  { Icon: ListFilter, text: 'Filter by food, travel, bills and more' },
];

/** Frame of the login and register pages. Logged-in users continue to the page they wanted. */
export function AuthLayout() {
  const session = useSession();
  const { state } = useLocation();
  if (session === undefined) return <LoadingState />;
  if (session) return <Navigate to={state?.from ?? '/dashboard'} replace />;

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <header className="relative overflow-hidden bg-navy-900 px-4 py-6 sm:px-8 lg:flex lg:w-[46%] lg:flex-col lg:justify-between lg:p-14">
        <svg
          aria-hidden
          viewBox="0 0 400 400"
          fill="none"
          stroke="currentColor"
          strokeWidth="36"
          className="absolute -right-32 -bottom-36 hidden w-120 text-navy-800 lg:block"
        >
          <circle cx="200" cy="200" r="60" />
          <circle cx="200" cy="200" r="120" />
          <circle cx="200" cy="200" r="180" />
        </svg>
        <div className="relative">
          <Brand />
        </div>
        <div className="relative hidden lg:block">
          <p className="max-w-md text-4xl leading-tight font-bold tracking-tight text-balance text-white xl:text-5xl xl:leading-tight">
            Know where your money goes.
          </p>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-blue-100">
                <Icon aria-hidden className="size-5 shrink-0 text-mint" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative hidden text-sm text-blue-100/80 lg:block">Only you can see your transactions.</p>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 py-8 sm:items-center">
        <div className="panel w-full max-w-md p-6 sm:p-9">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
