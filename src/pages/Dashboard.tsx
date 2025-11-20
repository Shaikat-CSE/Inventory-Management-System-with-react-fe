import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Paper,
  CircularProgress,
  Alert,
  Chip,
  Stack,
  Avatar,
  Divider,
  LinearProgress,
} from '@mui/material';
// Using CSS grid via Box to avoid Grid API/version issues
import { TrendingUp, Inventory, WarningAmber, ShoppingCartCheckout } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { DashboardData, InventoryStats } from '../types';
import apiService from '../services/api';
import { formatCurrency } from '../utils/format';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [stats, setStats] = useState<InventoryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [dashboardResponse, statsResponse] = await Promise.all([
          apiService.getDashboardData(),
          apiService.getInventoryStats(),
        ]);
        setDashboardData(dashboardResponse);
        setStats(statsResponse);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Derived KPI list (no hooks to avoid hook-order issues with early returns)
  const kpis: Array<{ label: string; value: string | number; color: string; icon: React.ReactNode; chipColor: 'default' | 'success' | 'warning' | 'error'; }> = stats ? [
    {
      label: 'Total Products',
      value: stats.total_products,
      color: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
      icon: <Inventory />,
      chipColor: 'default' as const,
    },
    {
      label: 'Low Stock',
      value: stats.low_stock_products,
      color: 'linear-gradient(135deg, #F59E0B 0%, #F97316 100%)',
      icon: <WarningAmber />,
      chipColor: 'warning' as const,
    },
    {
      label: 'Out of Stock',
      value: stats.out_of_stock_products,
      color: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
      icon: <ShoppingCartCheckout />,
      chipColor: 'error' as const,
    },
    {
      label: 'Total Value',
      value: formatCurrency(stats.total_value),
      color: 'linear-gradient(135deg, #10B981 0%, #22C55E 100%)',
      icon: <TrendingUp />,
      chipColor: 'success' as const,
    },
  ] : [];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">{error}</Alert>
    );
  }

  const monthlyTrend = dashboardData?.monthly_trend || [];
  const maxTrend = monthlyTrend.reduce((m, t) => Math.max(m, t.count), 0) || 1;

  return (
    <>
      <Box sx={{
        mb: 3,
        p: 3,
        borderRadius: 3,
        background: 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(16,185,129,0.08) 100%)',
        border: '1px solid',
        borderColor: 'divider',
      }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Dashboard
            </Typography>
            {user && (
              <Typography variant="subtitle1" color="textSecondary">
                Welcome back, {user.first_name} {user.last_name} · {user.role_display}
              </Typography>
            )}
          </Box>
        </Stack>
      </Box>

      {stats && (
        <Box sx={{
          mb: 3,
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: '1fr',
            sm: '1fr 1fr',
            md: 'repeat(4, 1fr)'
          }
        }}>
          {kpis.map((kpi, idx) => (
            <Card key={idx} sx={{
              height: '100%',
              borderRadius: 3,
              overflow: 'hidden',
              border: '1px solid',
              borderColor: 'divider',
            }}>
              <Box sx={{ p: 2, background: kpi.color, color: '#fff' }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                    {kpi.icon}
                  </Avatar>
                  <Typography variant="subtitle2" sx={{ opacity: 0.9 }}>{kpi.label}</Typography>
                </Stack>
              </Box>
              <CardContent>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="h4" fontWeight={700}>
                    {kpi.value}
                  </Typography>
                  <Chip size="small" color={kpi.chipColor} label="Live" variant="outlined" />
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {dashboardData && (
        <Box sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', md: '7fr 5fr' }
        }}>
          <Box>
            <Paper sx={{ p: 2.5, borderRadius: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={700}>
                Monthly Transactions
              </Typography>
              {monthlyTrend.length === 0 ? (
                <Typography color="textSecondary">No data</Typography>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, height: 220, p: 1 }}>
                  {monthlyTrend.map((m, i) => (
                    <Box key={i} sx={{ flex: 1 }}>
                      <Box sx={{
                        height: `${Math.max(8, Math.round((m.count / maxTrend) * 180))}px`,
                        background: 'linear-gradient(180deg, #6366F1 0%, #22C55E 100%)',
                        borderRadius: 1,
                      }} />
                      <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 0.5, textAlign: 'center' }}>
                        {m.month.split(' ')[0]}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
              <LinearProgress variant="determinate" value={Math.min(100, (stats?.total_transactions_this_month || 0) * 5)} sx={{ mt: 1 }} />
            </Paper>
          </Box>
          <Box>
            <Paper sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
              <Typography variant="h6" gutterBottom fontWeight={700}>
                Low Stock Products
              </Typography>
              <Divider sx={{ mb: 1 }} />
              {dashboardData.low_stock_products.length > 0 ? (
                <Stack spacing={1.25}>
                  {dashboardData.low_stock_products.map((product) => (
                    <Stack key={product.id} direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{product.name}</Typography>
                        <Typography variant="caption" color="textSecondary">SKU: {product.sku}</Typography>
                      </Box>
                      <Chip color="warning" size="small" label={`Qty: ${product.quantity}`} />
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <Typography color="textSecondary">No low stock products</Typography>
              )}
            </Paper>
          </Box>
          <Box sx={{ gridColumn: '1 / -1' }}>
            <Paper sx={{ p: 2.5, borderRadius: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={700}>
                Recent Transactions
              </Typography>
              {dashboardData.recent_transactions.length > 0 ? (
                <Box sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: 'repeat(3, 1fr)' } }}>
                  {dashboardData.recent_transactions.map((transaction) => (
                    <Box key={transaction.id} sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                      <Typography variant="body2" fontWeight={600}>
                        {transaction.product_name}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                        <Chip size="small" color={transaction.transaction_type === 'in' ? 'success' : 'error'} label={transaction.transaction_type.toUpperCase()} />
                        <Typography variant="caption" color="textSecondary">{new Date(transaction.created_at).toLocaleDateString()}</Typography>
                      </Stack>
                      <Typography variant="caption" color="textSecondary">Quantity: {transaction.quantity}</Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography color="textSecondary">No recent transactions</Typography>
              )}
            </Paper>
          </Box>
        </Box>
      )}
    </>
  );
};

export default Dashboard;
