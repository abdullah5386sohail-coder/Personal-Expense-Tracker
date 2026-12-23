import { Navigate, Outlet, useLocation } from 'react-router';
import { LoadingState } from '../components/common/LoadingState';
import { Brand } from '../components/layout/Brand';
import { useSession } from '../hooks/useAuth';

/** Frame of the login and register pages. Logged-in users continue to the page they wanted. */
export function AuthLayout() {
  const session = useSession();
  const { state } = useLocation();
  if (session === undefined) return <LoadingState />;
  if (session) return <Navigate to={state?.from ?? '/dashboard'} replace />;

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <header className="bg-navy-900 px-4 py-5 sm:px-8 lg:flex lg:w-2/5 lg:flex-col lg:justify-between lg:p-12">
        <Brand />
        <p className="hidden max-w-sm text-3xl leading-snug font-semibold text-balance text-white lg:block">
          Record, manage and understand your income and expenses.
        </p>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 py-10 sm:items-center">
        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
