import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Wraps any route that requires authentication.
 * If no JWT token is present the user is redirected to /login.
 * The `replace` prop replaces the history entry so the back-button
 * won't loop them back to the protected page.
 */
export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}
