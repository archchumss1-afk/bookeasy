import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { homeFor } from '../utils/roles.js';

// Wrap routes that need a logged-in user, optionally limited to certain roles.
// <Route element={<ProtectedRoute roles={['provider']} />}> ...routes... </Route>
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p role="status" className="py-16 text-center text-ink-soft">Loading your account...</p>;

  // Not logged in: go to login and remember where they wanted to go
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  // Logged in with the wrong role: send them to their own home
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;

  return <Outlet />;
}
