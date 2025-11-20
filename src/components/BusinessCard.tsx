import React from 'react';
import {
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Box,
  Avatar,
  Chip,
  useTheme,
  Fade
} from '@mui/material';
import {
  Business,
  LocationOn,
  Email,
  Phone,
  Domain,
  CheckCircle
} from '@mui/icons-material';
import { Tenant } from '../types';

interface BusinessCardProps {
  tenant: Tenant;
  isSelected: boolean;
  onSelect: (tenant: Tenant) => void;
  animationDelay?: number;
}

const BusinessCard: React.FC<BusinessCardProps> = ({ 
  tenant, 
  isSelected, 
  onSelect, 
  animationDelay = 0 
}) => {
  const theme = useTheme();

  const getBusinessIcon = () => {
    return <Business sx={{ fontSize: 40, color: theme.palette.primary.main }} />;
  };

  const getBusinessSubtitle = () => {
    if (tenant.domain) return tenant.domain;
    if (tenant.email) return tenant.email;
    if (tenant.phone) return tenant.phone;
    return 'Business Location';
  };

  return (
    <Fade in timeout={300 + animationDelay}>
      <Card 
        elevation={isSelected ? 8 : 2}
        sx={{
          height: '100%',
          transition: 'all 0.3s ease-in-out',
          transform: isSelected ? 'scale(1.02)' : 'scale(1)',
          border: isSelected ? `2px solid ${theme.palette.primary.main}` : '2px solid transparent',
          '&:hover': {
            elevation: 6,
            transform: 'translateY(-4px)',
          }
        }}
      >
        <CardActionArea 
          onClick={() => onSelect(tenant)}
          sx={{ height: '100%', p: 2 }}
        >
          <CardContent sx={{ 
            textAlign: 'center', 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            {/* Business Icon */}
            <Box>
              <Avatar 
                sx={{ 
                  width: 80, 
                  height: 80, 
                  mx: 'auto',
                  bgcolor: theme.palette.primary.light,
                  mb: 2
                }}
              >
                {getBusinessIcon()}
              </Avatar>

              {/* Business Name */}
              <Typography variant="h5" component="h2" gutterBottom fontWeight="bold">
                {tenant.name}
              </Typography>

              {/* Business Subtitle */}
              <Typography variant="body2" color="text.secondary" mb={2}>
                {getBusinessSubtitle()}
              </Typography>
            </Box>

            {/* Business Details */}
            <Box>
              {tenant.address && (
                <Box display="flex" alignItems="center" justifyContent="center" mb={1}>
                  <LocationOn sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary">
                    {tenant.address.length > 30 ? `${tenant.address.substring(0, 30)}...` : tenant.address}
                  </Typography>
                </Box>
              )}
              
              {tenant.email && (
                <Box display="flex" alignItems="center" justifyContent="center" mb={1}>
                  <Email sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary">
                    {tenant.email}
                  </Typography>
                </Box>
              )}

              {tenant.phone && (
                <Box display="flex" alignItems="center" justifyContent="center" mb={1}>
                  <Phone sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary">
                    {tenant.phone}
                  </Typography>
                </Box>
              )}

              {tenant.domain && (
                <Box display="flex" alignItems="center" justifyContent="center">
                  <Domain sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary">
                    {tenant.domain}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Selection Indicator */}
            {isSelected && (
              <Box mt={2}>
                <Chip 
                  label="Selected" 
                  color="primary" 
                  size="small"
                  icon={<CheckCircle />}
                />
              </Box>
            )}
          </CardContent>
        </CardActionArea>
      </Card>
    </Fade>
  );
};

export default BusinessCard;