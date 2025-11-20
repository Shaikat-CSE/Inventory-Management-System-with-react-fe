import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Alert,
  Chip,
  Container,
  useTheme
} from '@mui/material';
import {
  Store,
  CheckCircle
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import { Tenant } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import BusinessCard from '../components/BusinessCard';

const BusinessSelector: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { user } = useAuth();
  const { store, setStore } = useStore();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTenant, setSelectedTenant] = useState<number | null>(store.id);

  useEffect(() => {
    const loadBusinesses = async () => {
      try {
        if (!user) return;

        let businessList: Tenant[] = [];
        
        if (user.role === 'super_admin') {
          // Super admin can see all active tenants
          businessList = await apiService.getTenants();
          businessList = businessList.filter(t => t.is_active);
        } else {
          // Regular users see their assigned stores
          businessList = await apiService.getMyStores();
        }

        setTenants(businessList);

        // If user has only one business, auto-select it
        if (businessList.length === 1 && !store.id) {
          handleBusinessSelect(businessList[0]);
          return;
        }

      } catch (e: any) {
        setError(e?.response?.data?.error || 'Failed to load businesses');
      } finally {
        setLoading(false);
      }
    };

    loadBusinesses();
  }, [user, store.id]);

  const handleBusinessSelect = (tenant: Tenant) => {
    setSelectedTenant(tenant.id);
    setStore({ id: tenant.id, name: tenant.name });
    
    // Small delay for visual feedback, then navigate
    setTimeout(() => {
      navigate('/dashboard', { replace: true });
    }, 500);
  };


  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box py={4}>
        {/* Header */}
        <Box textAlign="center" mb={4}>
          <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
            Select Your Business
          </Typography>
          <Typography variant="h6" color="text.secondary" mb={2}>
            Choose the business you want to manage
          </Typography>
          {user?.role === 'super_admin' && (
            <Chip 
              label="Super Admin" 
              color="primary" 
              variant="outlined"
              icon={<CheckCircle />}
            />
          )}
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Business Cards */}
        {tenants.length > 0 ? (
          <Grid container spacing={3}>
            {tenants.map((tenant, index) => (
              <Grid item xs={12} sm={6} md={4} key={tenant.id}>
                <BusinessCard
                  tenant={tenant}
                  isSelected={selectedTenant === tenant.id}
                  onSelect={handleBusinessSelect}
                  animationDelay={index * 100}
                />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
            <Store sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Businesses Found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.role === 'super_admin' 
                ? 'No active businesses are available in the system.'
                : 'You are not assigned to any businesses. Please contact your administrator.'
              }
            </Typography>
          </Paper>
        )}

        {/* Footer Info */}
        {tenants.length > 0 && (
          <Box mt={4} textAlign="center">
            <Typography variant="body2" color="text.secondary">
              You have access to {tenants.length} business{tenants.length !== 1 ? 'es' : ''}
            </Typography>
            {user?.role === 'super_admin' && (
              <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                As a Super Admin, you can manage all businesses in the system
              </Typography>
            )}
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default BusinessSelector;