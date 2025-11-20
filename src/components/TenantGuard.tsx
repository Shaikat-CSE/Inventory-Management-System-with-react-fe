import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Alert } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';

interface TenantGuardProps {
  children: React.ReactNode;
}

/**
 * Component that ensures user has selected a store before accessing protected routes
 */
const TenantGuard: React.FC<TenantGuardProps> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const { store, setStore } = useStore();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate('/login');
      return;
    }

    // Super admin can work without store selection (will see all data)
    if (user.role === 'super_admin') {
      setChecking(false);
      return;
    }

    // Regular users must have a store selected
    if (!store.id) {
      // Check if user has a default tenant
      const userTenant = (user as any).tenant;
      if (userTenant) {
        // Auto-select user's tenant
        const storeName = (user as any).tenant_name || `Store ${userTenant}`;
        setStore({ id: userTenant, name: storeName });
        setChecking(false);
        return;
      }
      
      // No store selected and no default tenant, redirect to business selector
      navigate('/select-business');
      return;
    }

    setChecking(false);
  }, [user, store.id, authLoading, navigate]);

  if (authLoading || checking) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  // Show warning if super admin has no store selected
  if (user?.role === 'super_admin' && !store.id) {
    return (
      <Box>
        <Alert severity="info" sx={{ mb: 2 }}>
          You are viewing data from all stores. Select a specific store from the navigation to filter data.
        </Alert>
        {children}
      </Box>
    );
  }

  return <>{children}</>;
};

export default TenantGuard;