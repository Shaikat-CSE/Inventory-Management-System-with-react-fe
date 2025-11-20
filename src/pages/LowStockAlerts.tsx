import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Warning,
  Error,
  Info,
  TrendingUp,
  Add,
} from '@mui/icons-material';
import { LowStockAlert, StockMovement } from '../types';
import apiService from '../services/api';


const LowStockAlerts: React.FC = () => {
  const [alerts, setAlerts] = useState<LowStockAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stockInDialogOpen, setStockInDialogOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<LowStockAlert | null>(null);
  const [stockInData, setStockInData] = useState({
    quantity: 1,
    unit_price: 0,
    reference_number: '',
    notes: '',
  });

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const data = await apiService.getLowStockAlerts();
      setAlerts(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load low stock alerts');
    } finally {
      setLoading(false);
    }
  };

  const handleStockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlert) return;

    try {
      await apiService.createStockMovement({
        product: selectedAlert.product_id,
        movement_type: 'in',
        quantity: stockInData.quantity,
        unit_price: stockInData.unit_price,
        reference_number: stockInData.reference_number,
        notes: stockInData.notes,
      });
      
      // Refresh alerts
      await fetchAlerts();
      setStockInDialogOpen(false);
      setSelectedAlert(null);
      setStockInData({
        quantity: 1,
        unit_price: 0,
        reference_number: '',
        notes: '',
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create stock movement');
    }
  };

  const getUrgencyIcon = (urgency: LowStockAlert['urgency_level']) => {
    switch (urgency) {
      case 'critical':
        return <Error color="error" />;
      case 'high':
        return <Warning color="error" />;
      case 'medium':
        return <Warning color="warning" />;
      case 'low':
        return <Info color="info" />;
      default:
        return <Info />;
    }
  };

  const getUrgencyColor = (urgency: LowStockAlert['urgency_level']) => {
    switch (urgency) {
      case 'critical':
        return 'error';
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'default';
    }
  };

  const getUrgencyText = (urgency: LowStockAlert['urgency_level']) => {
    switch (urgency) {
      case 'critical':
        return 'Critical';
      case 'high':
        return 'High';
      case 'medium':
        return 'Medium';
      case 'low':
        return 'Low';
      default:
        return 'Unknown';
    }
  };

  const getStockStatus = (alert: LowStockAlert) => {
    if (alert.current_quantity === 0) {
      return 'Out of Stock';
    } else if (alert.current_quantity <= alert.reorder_level * 0.5) {
      return 'Very Low';
    } else if (alert.current_quantity <= alert.reorder_level * 0.8) {
      return 'Low';
    } else {
      return 'Below Reorder Level';
    }
  };

  if (loading) {
    return (
      <>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </>
    );
  }

  return (
    <>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" gutterBottom>
            Low Stock Alerts
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {alerts.length} products need attention
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {alerts.length === 0 ? (
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="textSecondary">
              No low stock alerts
            </Typography>
            <Typography variant="body2" color="textSecondary">
              All products are well stocked!
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {alerts.map((alert) => (
              <Grid item xs={12} sm={6} md={4} key={alert.product_id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Typography variant="h6" component="h2" noWrap>
                        {alert.product_name}
                      </Typography>
                      <Chip
                        icon={getUrgencyIcon(alert.urgency_level)}
                        label={getUrgencyText(alert.urgency_level)}
                        color={getUrgencyColor(alert.urgency_level) as any}
                        size="small"
                      />
                    </Box>
                    
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      SKU: {alert.sku}
                    </Typography>
                    
                    <Box display="flex" justifyContent="space-between" mt={2}>
                      <Typography variant="body2" color="textSecondary">
                        Current Stock:
                      </Typography>
                      <Typography 
                        variant="h6" 
                        color={alert.current_quantity === 0 ? 'error.main' : 'warning.main'}
                        fontWeight="medium"
                      >
                        {alert.current_quantity}
                      </Typography>
                    </Box>
                    
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" color="textSecondary">
                        Reorder Level:
                      </Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {alert.reorder_level}
                      </Typography>
                    </Box>
                    
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" color="textSecondary">
                        Status:
                      </Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {getStockStatus(alert)}
                      </Typography>
                    </Box>
                    
                    {alert.days_since_last_movement > 0 && (
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2" color="textSecondary">
                          Days Since Last Movement:
                        </Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {alert.days_since_last_movement}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                  
                  <Box p={2} pt={0}>
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<TrendingUp />}
                      onClick={() => {
                        setSelectedAlert(alert);
                        setStockInDialogOpen(true);
                      }}
                    >
                      Stock In
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Summary Table */}
        {alerts.length > 0 && (
          <Box mt={4}>
            <Typography variant="h6" gutterBottom>
              Summary
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Product</TableCell>
                    <TableCell>SKU</TableCell>
                    <TableCell>Current Stock</TableCell>
                    <TableCell>Reorder Level</TableCell>
                    <TableCell>Urgency</TableCell>
                    <TableCell>Days Since Last Movement</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {alerts.map((alert) => (
                    <TableRow key={alert.product_id}>
                      <TableCell>{alert.product_name}</TableCell>
                      <TableCell>{alert.sku}</TableCell>
                      <TableCell>
                        <Typography 
                          color={alert.current_quantity === 0 ? 'error.main' : 'warning.main'}
                          fontWeight="medium"
                        >
                          {alert.current_quantity}
                        </Typography>
                      </TableCell>
                      <TableCell>{alert.reorder_level}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getUrgencyIcon(alert.urgency_level)}
                          label={getUrgencyText(alert.urgency_level)}
                          color={getUrgencyColor(alert.urgency_level) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{alert.days_since_last_movement}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Add />}
                          onClick={() => {
                            setSelectedAlert(alert);
                            setStockInDialogOpen(true);
                          }}
                        >
                          Stock In
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Box>

      {/* Stock In Dialog */}
      <Dialog open={stockInDialogOpen} onClose={() => setStockInDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Stock In - {selectedAlert?.product_name}</DialogTitle>
        <form onSubmit={handleStockIn}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Alert severity="info">
                  Current stock: {selectedAlert?.current_quantity} | 
                  Reorder level: {selectedAlert?.reorder_level}
                </Alert>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Quantity to Add"
                  type="number"
                  value={stockInData.quantity}
                  onChange={(e) => setStockInData({ ...stockInData, quantity: parseInt(e.target.value) || 1 })}
                  required
                  inputProps={{ min: 1 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Unit Price"
                  type="number"
                  value={stockInData.unit_price}
                  onChange={(e) => setStockInData({ ...stockInData, unit_price: parseFloat(e.target.value) || 0 })}
                  required
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reference Number"
                  value={stockInData.reference_number}
                  onChange={(e) => setStockInData({ ...stockInData, reference_number: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={3}
                  value={stockInData.notes}
                  onChange={(e) => setStockInData({ ...stockInData, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setStockInDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Add Stock
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default LowStockAlerts;
