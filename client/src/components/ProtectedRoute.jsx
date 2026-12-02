import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Wraps any route that requires authentication.
 * If no JWT token is present the user is redirected to /login.
 * Optional `requiredRole` prop (e.g. "LIBRARIAN") redirects to / if the
 * logged-in user lacks that role.
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, user } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (requiredRole && user?.role !== requiredRole) return <Navigate to="/" replace />;
  return children;
}
