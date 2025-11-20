import React, { useState, useEffect } from 'react';
import {
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Box,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Business,
  CheckCircle,
  SwapHoriz,
  Settings
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { Tenant } from '../types';
import apiService from '../services/api';

interface BusinessSwitcherProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
}

const BusinessSwitcher: React.FC<BusinessSwitcherProps> = ({ anchorEl, open, onClose }) => {
  const { user } = useAuth();
  const { store, setStore } = useStore();
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && user) {
      loadBusinesses();
    }
  }, [open, user]);

  const loadBusinesses = async () => {
    setLoading(true);
    setError(null);
    try {
      let businessList: Tenant[] = [];
      
      if (user?.role === 'super_admin') {
        businessList = await apiService.getTenants();
        businessList = businessList.filter(t => t.is_active);
      } else {
        businessList = await apiService.getMyStores();
      }
      
      setBusinesses(businessList);
    } catch (e: any) {
      setError('Failed to load businesses');
    } finally {
      setLoading(false);
    }
  };

  const handleBusinessSelect = (business: Tenant) => {
    setStore({ id: business.id, name: business.name });
    onClose();
    // Optionally navigate to dashboard to refresh data
    if (window.location.pathname !== '/dashboard') {
      navigate('/dashboard');
    }
  };

  const handleManageBusinesses = () => {
    onClose();
    navigate('/select-business');
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          minWidth: 280,
          maxWidth: 320,
          maxHeight: 400,
          overflow: 'auto'
        }
      }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
    >
      {/* Header */}
      <Box px={2} py={1}>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="bold">
          Switch Business
        </Typography>
        {store.name && (
          <Typography variant="caption" color="text.secondary">
            Current: {store.name}
          </Typography>
        )}
      </Box>
      
      <Divider />

      {/* Loading State */}
      {loading && (
        <Box display="flex" justifyContent="center" py={2}>
          <CircularProgress size={24} />
        </Box>
      )}

      {/* Error State */}
      {error && (
        <Box px={2} py={1}>
          <Alert severity="error" variant="outlined" sx={{ fontSize: '0.75rem' }}>
            {error}
          </Alert>
        </Box>
      )}

      {/* Business List */}
      {!loading && !error && businesses.length > 0 && (
        <>
          {businesses.map((business) => (
            <MenuItem
              key={business.id}
              onClick={() => handleBusinessSelect(business)}
              selected={store.id === business.id}
              sx={{ py: 1.5 }}
            >
              <ListItemIcon>
                {store.id === business.id ? (
                  <CheckCircle color="primary" />
                ) : (
                  <Business />
                )}
              </ListItemIcon>
              <ListItemText
                primary={business.name}
                secondary={
                  business.domain || 
                  business.email || 
                  business.phone || 
                  'Business'
                }
                primaryTypographyProps={{
                  fontWeight: store.id === business.id ? 'bold' : 'normal'
                }}
              />
            </MenuItem>
          ))}
          
          <Divider />
          
          {/* Manage Businesses Option */}
          <MenuItem onClick={handleManageBusinesses} sx={{ py: 1.5 }}>
            <ListItemIcon>
              <Settings />
            </ListItemIcon>
            <ListItemText 
              primary="Manage Businesses"
              secondary="View all available businesses"
            />
          </MenuItem>
        </>
      )}

      {/* No Businesses */}
      {!loading && !error && businesses.length === 0 && (
        <Box px={2} py={2} textAlign="center">
          <Typography variant="body2" color="text.secondary">
            No businesses available
          </Typography>
        </Box>
      )}
    </Menu>
  );
};

export default BusinessSwitcher;