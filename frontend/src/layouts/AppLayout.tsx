import { Navigate, Outlet, useLocation } from 'react-router';
import { LoadingState } from '../components/common/LoadingState';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import { useSession } from '../hooks/useAuth';

/** Frame of all private pages. Visitors who are not logged in go to the login page. */
export function AppLayout() {
  const session = useSession();
  const { pathname } = useLocation();
  if (session === undefined) return <LoadingState />;
  if (!session) return <Navigate to="/login" replace state={{ from: pathname }} />;

  return (
    <div className="lg:flex lg:h-dvh">
      <Sidebar />
      <div className="min-w-0 flex-1 lg:p-4">
        <Header />
        <main className="min-h-dvh bg-canvas px-4 pt-5 pb-28 sm:px-6 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:rounded-2xl lg:border lg:border-line lg:px-8 lg:py-7">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
