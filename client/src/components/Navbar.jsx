import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import { btnPrimary } from './ui.js';

const linkClass = ({ isActive }) =>
  `rounded-md px-2 py-1 text-sm font-medium hover:bg-pine-tint ${isActive ? 'text-pine underline decoration-2 underline-offset-8' : 'text-ink'}`;

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-line bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link to="/" aria-label="BookEasy home">
            <Logo />
          </Link>
          <NavLink to="/" end className={linkClass}>
            Find a business
          </NavLink>
          {user?.role === 'customer' && (
            <NavLink to="/my-bookings" className={linkClass}>
              My bookings
            </NavLink>
          )}
          {(user?.role === 'provider' || user?.role === 'admin') && (
            <NavLink to="/provider" className={linkClass}>
              My business
            </NavLink>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-ink-soft">
                Signed in as <span className="font-medium text-ink">{user.name}</span>
              </span>
              <button type="button" onClick={logout} className="rounded-md px-2 py-1 text-sm font-medium text-ink hover:bg-pine-tint">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-md px-2 py-1 text-sm font-medium text-ink hover:bg-pine-tint">
                Log in
              </Link>
              <Link to="/register" className={btnPrimary}>
                Create account
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
