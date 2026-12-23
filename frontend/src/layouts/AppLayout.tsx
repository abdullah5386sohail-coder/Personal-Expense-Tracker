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
    <div className="flex min-h-dvh flex-col">
      <Header />
      <div className="flex flex-1 flex-col lg:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
