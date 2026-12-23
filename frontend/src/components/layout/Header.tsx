import { Brand } from './Brand';
import { LogoutButton } from './LogoutButton';

/** Application name and logout on small screens. On desktop the sidebar shows both. */
export function Header() {
  return (
    <header className="flex min-h-18 items-center justify-between gap-4 px-4 sm:px-6 lg:hidden">
      <Brand />
      <LogoutButton className="btn-secondary shrink-0 px-3" />
    </header>
  );
}
