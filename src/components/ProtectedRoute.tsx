import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CircularProgress, Box } from '@mui/material';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  const selectingPaths = ['/select-business', '/select-store'];
  const isSelectingStore = selectingPaths.includes(location.pathname);
  const hasStore = !!localStorage.getItem('store_id') || user.role !== 'super_admin';
  if (!hasStore && !isSelectingStore) {
    return <Navigate to="/select-business" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
