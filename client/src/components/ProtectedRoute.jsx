import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  const storedToken = token || localStorage.getItem('token');

  if (!storedToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
}