import { useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="text-center p-4">Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (user.role.toLowerCase() !== role) return <Navigate to="/login" replace />;

  return children;
};

export default ProtectedRoute;