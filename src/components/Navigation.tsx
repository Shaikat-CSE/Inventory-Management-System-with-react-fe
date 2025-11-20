import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Divider,
  useTheme,
  useMediaQuery,
  Chip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Inventory,
  Category,
  BrandingWatermark,
  Straighten,
  ShoppingCart,
  LocalShipping,
  Assessment,
  AccountCircle,
  Logout,
  Add,
  Search,
  Warning,
  ReceiptLong,
  People,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import BusinessSwitcher from './BusinessSwitcher';

const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const { store } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [businessMenuAnchor, setBusinessMenuAnchor] = useState<null | HTMLElement>(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleBusinessMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setBusinessMenuAnchor(event.currentTarget);
  };

  const handleBusinessMenuClose = () => {
    setBusinessMenuAnchor(null);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    handleProfileMenuClose();
  };

  const currentStoreName = store.name || (user?.role === 'super_admin' ? 'Select Store' : (user as any)?.tenant_name || 'Store');

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    { text: 'Products', icon: <Inventory />, path: '/products' },
    { text: 'Categories', icon: <Category />, path: '/categories' },
    { text: 'Brands', icon: <BrandingWatermark />, path: '/brands' },
    { text: 'Units', icon: <Straighten />, path: '/units' },
    { text: 'Stock Movements', icon: <ShoppingCart />, path: '/stock-movements' },
    { text: 'Customers', icon: <People />, path: '/customers' },
    { text: 'Suppliers', icon: <LocalShipping />, path: '/suppliers' },
    { text: 'Sales', icon: <ReceiptLong />, path: '/sales' },
    { text: 'Returns', icon: <ReceiptLong />, path: '/returns' },
    { text: 'Purchase Orders', icon: <Assessment />, path: '/purchase-orders' },
    { text: 'Low Stock Alerts', icon: <Warning />, path: '/low-stock' },
    { text: 'Reports', icon: <Assessment />, path: '/reports' },
  ];

  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          Inventory System
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => {
                navigate(item.path);
                setMobileOpen(false);
              }}
              selected={location.pathname === item.path}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
        <Toolbar>
          {isMobile && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Inventory Management System
          </Typography>
          <Chip
            label={currentStoreName}
            color="default"
            variant="outlined"
            onClick={handleBusinessMenuOpen}
            sx={{ 
              mr: 2, 
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)'
              }
            }}
          />
          <Button
            color="inherit"
            startIcon={<Add />}
            onClick={() => navigate('/products/new')}
            sx={{ mr: 2 }}
          >
            Add Product
          </Button>
          <Button
            color="inherit"
            startIcon={<Search />}
            onClick={() => navigate('/products/search')}
            sx={{ mr: 2 }}
          >
            Search
          </Button>
          <IconButton
            size="large"
            edge="end"
            aria-label="account of current user"
            aria-controls="primary-search-account-menu"
            aria-haspopup="true"
            onClick={handleProfileMenuOpen}
            color="inherit"
          >
            <AccountCircle />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
      >
        <MenuItem disabled>
          <Typography variant="body2">
            {user?.first_name} {user?.last_name}
          </Typography>
        </MenuItem>
        <MenuItem disabled>
          <Typography variant="caption" color="textSecondary">
            {user?.role_display}
          </Typography>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      {/* Business Switcher Menu */}
      <BusinessSwitcher
        anchorEl={businessMenuAnchor}
        open={Boolean(businessMenuAnchor)}
        onClose={handleBusinessMenuClose}
      />

      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 },
          }}
        >
          {drawer}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 },
          }}
          open
        >
          {drawer}
        </Drawer>
      )}
    </>
  );
};

export default Navigation;
