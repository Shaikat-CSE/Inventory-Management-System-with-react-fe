import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  Grid,
} from '@mui/material';
import {
  Add,
  TrendingUp,
  TrendingDown,
  SwapHoriz,
  Warning,
  CheckCircle,
} from '@mui/icons-material';
import { StockMovement, Product } from '../types';
import apiService from '../services/api';

import { formatCurrency } from '../utils/format';

const StockMovements: React.FC = () => {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    product: '',
    movement_type: 'in' as StockMovement['movement_type'],
    quantity: 1,
    unit_price: 0,
    reference_number: '',
    notes: '',
    from_location: '',
    to_location: '',
    batch_number: '',
    expiry_date: '',
  });

  const movementTypes = [
    { value: 'in', label: 'Stock In', icon: <TrendingUp color="success" /> },
    { value: 'out', label: 'Stock Out', icon: <TrendingDown color="error" /> },
    { value: 'adjustment', label: 'Adjustment', icon: <SwapHoriz color="warning" /> },
    { value: 'return', label: 'Return', icon: <CheckCircle color="info" /> },
    { value: 'transfer', label: 'Transfer', icon: <SwapHoriz color="primary" /> },
    { value: 'damage', label: 'Damage', icon: <Warning color="error" /> },
    { value: 'expired', label: 'Expired', icon: <Warning color="warning" /> },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [movementsData, productsData] = await Promise.all([
        apiService.getStockMovements(),
        apiService.getProducts(),
      ]);
      setMovements(movementsData);
      setProducts(productsData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        product: parseInt(formData.product),
        quantity: parseInt(formData.quantity.toString()),
        unit_price: parseFloat(formData.unit_price.toString()),
      };
      
      await apiService.createStockMovement(submitData);
      await fetchData(); // Refresh data
      handleCloseDialog();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create stock movement');
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setFormData({
      product: '',
      movement_type: 'in',
      quantity: 1,
      unit_price: 0,
      reference_number: '',
      notes: '',
      from_location: '',
      to_location: '',
      batch_number: '',
      expiry_date: '',
    });
  };

  const getMovementIcon = (type: StockMovement['movement_type']) => {
    const movementType = movementTypes.find(t => t.value === type);
    return movementType?.icon || <SwapHoriz />;
  };

  const getMovementColor = (type: StockMovement['movement_type']) => {
    switch (type) {
      case 'in':
      case 'return':
        return 'success';
      case 'out':
      case 'damage':
      case 'expired':
        return 'error';
      case 'adjustment':
        return 'warning';
      case 'transfer':
        return 'info';
      default:
        return 'default';
    }
  };

  const handleTabChange = async (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setLoading(true);
    
    try {
      let data: StockMovement[] = [];
      switch (newValue) {
        case 0:
          data = await apiService.getStockMovements();
          break;
        case 1:
          data = await apiService.getTodayStockMovements();
          break;
        case 2:
          data = await apiService.getThisMonthStockMovements();
          break;
        default:
          data = await apiService.getStockMovements();
      }
      setMovements(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load movements');
    } finally {
      setLoading(false);
    }
  };

  if (loading && movements.length === 0) {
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
            Stock Movements
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setDialogOpen(true)}
          >
            Add Movement
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Paper sx={{ mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="All Movements" />
            <Tab label="Today" />
            <Tab label="This Month" />
          </Tabs>
        </Paper>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Product</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Unit Price</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Reference</TableCell>
                <TableCell>Created By</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {movements.map((movement) => (
                <TableRow key={movement.id}>
                  <TableCell>
                    {new Date(movement.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {movement.product_name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        SKU: {movement.product_sku}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={getMovementIcon(movement.movement_type)}
                      label={movementTypes.find(t => t.value === movement.movement_type)?.label || movement.movement_type}
                      color={getMovementColor(movement.movement_type) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography 
                      color={movement.movement_type === 'in' || movement.movement_type === 'return' ? 'success.main' : 'error.main'}
                      fontWeight="medium"
                    >
                      {movement.movement_type === 'in' || movement.movement_type === 'return' ? '+' : '-'}{movement.quantity}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {formatCurrency(movement.unit_price)}
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight="medium">
                      {formatCurrency(movement.total_amount)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {movement.reference_number || '-'}
                  </TableCell>
                  <TableCell>
                    {movement.created_by_name || '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {movements.length === 0 && (
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="textSecondary">
              No stock movements found
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setDialogOpen(true)}
              sx={{ mt: 2 }}
            >
              Add Your First Movement
            </Button>
          </Box>
        )}
      </Box>

      {/* Add Movement Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>Add Stock Movement</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ mt: 1, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <Box>
                <FormControl fullWidth required>
                  <InputLabel>Product</InputLabel>
                  <Select
                    value={formData.product}
                    onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                    label="Product"
                  >
                    {products.map((product) => (
                      <MenuItem key={product.id} value={product.id}>
                        {product.name} (SKU: {product.sku})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <FormControl fullWidth required>
                  <InputLabel>Movement Type</InputLabel>
                  <Select
                    value={formData.movement_type}
                    onChange={(e) => setFormData({ ...formData, movement_type: e.target.value as StockMovement['movement_type'] })}
                    label="Movement Type"
                  >
                    {movementTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        <Box display="flex" alignItems="center">
                          {type.icon}
                          <Box ml={1}>{type.label}</Box>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <TextField
                  fullWidth
                  label="Quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                  required
                  inputProps={{ min: 1 }}
                />
              </Box>
              <Box>
                <TextField
                  fullWidth
                  label="Unit Price"
                  type="number"
                  value={formData.unit_price}
                  onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || 0 })}
                  required
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Box>
              <Box>
                <TextField
                  fullWidth
                  label="Reference Number"
                  value={formData.reference_number}
                  onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
                />
              </Box>
              <Box>
                <TextField
                  fullWidth
                  label="Batch Number"
                  value={formData.batch_number}
                  onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                />
              </Box>
              <Box>
                <TextField
                  fullWidth
                  label="From Location"
                  value={formData.from_location}
                  onChange={(e) => setFormData({ ...formData, from_location: e.target.value })}
                />
              </Box>
              <Box>
                <TextField
                  fullWidth
                  label="To Location"
                  value={formData.to_location}
                  onChange={(e) => setFormData({ ...formData, to_location: e.target.value })}
                />
              </Box>
              <Box>
                <TextField
                  fullWidth
                  label="Expiry Date"
                  type="date"
                  value={formData.expiry_date}
                  onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Box>
              <Box sx={{ gridColumn: '1 / -1' }}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create Movement
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default StockMovements;
