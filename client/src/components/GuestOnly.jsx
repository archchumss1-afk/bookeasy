import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { homeFor } from '../utils/roles.js';

// Login and register pages are pointless for someone already logged in.
// After a successful login this also sends the user back to the page they originally wanted.
export default function GuestOnly() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p role="status" className="py-16 text-center text-ink-soft">Loading your account...</p>;
  if (user) return <Navigate to={location.state?.from?.pathname || homeFor(user.role)} replace />;
  return <Outlet />;
}
