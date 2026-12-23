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
    <div className="relative isolate flex min-h-dvh flex-col items-center justify-center gap-8 overflow-hidden bg-canvas px-4 py-10">
      <svg
        aria-hidden
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        strokeLinecap="round"
        className="absolute inset-0 -z-10 size-full"
      >
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="26" />
          </filter>
        </defs>
        <g strokeWidth="46" filter="url(#glow)" opacity="0.55">
          <path stroke="#8f1d5c" d="M-80 760C220 820 330 560 300 330S420-60 640-80" />
          <path stroke="#3b2aa8" d="M820 980c-40-260 180-320 330-420S1330 200 1520 160" />
          <path stroke="#0b7a6c" d="M1010 1000c0-180 160-260 280-330s170-160 240-200" />
        </g>
        <g strokeWidth="2.5">
          <path stroke="#d9489a" d="M-80 760C220 820 330 560 300 330S420-60 640-80" />
          <path stroke="#8b74ff" d="M820 980c-40-260 180-320 330-420S1330 200 1520 160" />
          <path stroke="#00dcc0" d="M1010 1000c0-180 160-260 280-330s170-160 240-200" />
        </g>
      </svg>
      <header>
        <Brand />
      </header>
      <main className="panel w-full max-w-md p-6 shadow-2xl sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}
