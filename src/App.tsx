import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './contexts/AuthContext';
import { StoreProvider } from './contexts/StoreContext';
import ProtectedRoute from './components/ProtectedRoute';
import TenantGuard from './components/TenantGuard';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import Categories from './pages/Categories';
import Brands from './pages/Brands';
import Units from './pages/Units';
import StockMovements from './pages/StockMovements';
import LowStockAlerts from './pages/LowStockAlerts';
import Suppliers from './pages/Suppliers';
import Customers from './pages/Customers';
import Sales from './pages/Sales';
import Returns from './pages/Returns';
import PurchaseOrders from './pages/PurchaseOrders';
import Reports from './pages/Reports';
import BusinessSelector from './pages/BusinessSelector';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <StoreProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/select-store" element={
                <ProtectedRoute>
                  <BusinessSelector />
                </ProtectedRoute>
              } />
              <Route path="/select-business" element={
                <ProtectedRoute>
                  <BusinessSelector />
                </ProtectedRoute>
              } />
              <Route path="/" element={
                <ProtectedRoute>
                  <TenantGuard>
                    <Layout />
                  </TenantGuard>
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="products" element={<Products />} />
                <Route path="products/new" element={<ProductForm />} />
                <Route path="products/:id/edit" element={<ProductForm />} />
                <Route path="categories" element={<Categories />} />
                <Route path="brands" element={<Brands />} />
                <Route path="units" element={<Units />} />
                <Route path="stock-movements" element={<StockMovements />} />
                <Route path="customers" element={<Customers />} />
                <Route path="suppliers" element={<Suppliers />} />
                <Route path="sales" element={<Sales />} />
                <Route path="returns" element={<Returns />} />
                <Route path="purchase-orders" element={<PurchaseOrders />} />
                <Route path="low-stock" element={<LowStockAlerts />} />
                <Route path="reports" element={<Reports />} />
              </Route>
            </Routes>
          </Router>
        </StoreProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
