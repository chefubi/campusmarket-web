import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

// Sends guests to the login page. This is a COMFORT for the user, not security:
// the API itself refuses private requests from anyone who is not logged in.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="container muted">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
