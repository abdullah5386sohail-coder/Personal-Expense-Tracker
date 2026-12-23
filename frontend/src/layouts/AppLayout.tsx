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
    <div className="lg:flex">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <Header />
        <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
