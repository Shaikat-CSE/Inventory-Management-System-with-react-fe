import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  CheckCircle,
  LocalShipping,
  ExpandMore,
  Assessment,
} from '@mui/icons-material';
import { PurchaseOrder, Supplier, Product } from '../types';
import apiService from '../services/api';

import { formatCurrency } from '../utils/format';

const PurchaseOrders: React.FC = () => {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPO, setEditingPO] = useState<PurchaseOrder | null>(null);
  const [formData, setFormData] = useState({
    supplier: '',
    expected_delivery: '',
    notes: '',
    items: [] as Array<{
      product: number;
      quantity: number;
      unit_price: number;
    }>,
  });

  const statusColors = {
    pending: 'warning',
    approved: 'info',
    received: 'success',
    cancelled: 'error',
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [poData, suppliersData, productsData] = await Promise.all([
        apiService.getPurchaseOrders(),
        apiService.getSuppliers(),
        apiService.getProducts(),
      ]);
      setPurchaseOrders(poData);
      setSuppliers(suppliersData);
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
        supplier: parseInt(formData.supplier),
        items: formData.items,
      };
      
      if (editingPO) {
        await apiService.updatePurchaseOrder(editingPO.id, submitData);
        await fetchData(); // Refresh data
      } else {
        await apiService.createPurchaseOrder(submitData);
        await fetchData(); // Refresh data
      }
      handleCloseDialog();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save purchase order');
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await apiService.approvePurchaseOrder(id);
      await fetchData(); // Refresh data
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to approve purchase order');
    }
  };

  const handleReceive = async (id: number) => {
    try {
      await apiService.receivePurchaseOrder(id);
      await fetchData(); // Refresh data
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to receive purchase order');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this purchase order?')) return;
    
    try {
      await apiService.deletePurchaseOrder(id);
      setPurchaseOrders(purchaseOrders.filter(po => po.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete purchase order');
    }
  };

  const handleEdit = (po: PurchaseOrder) => {
    setEditingPO(po);
    setFormData({
      supplier: po.supplier.toString(),
      expected_delivery: po.expected_delivery ? po.expected_delivery.split('T')[0] : '',
      notes: po.notes || '',
      items: po.items.map(item => ({
        product: item.product,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })),
    });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingPO(null);
    setFormData({
      supplier: '',
      expected_delivery: '',
      notes: '',
      items: [],
    });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product: 0, quantity: 1, unit_price: 0 }],
    });
  };

  const removeItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const getTotalAmount = () => {
    return formData.items.reduce((total, item) => total + (item.quantity * item.unit_price), 0);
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
            Purchase Orders
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setDialogOpen(true)}
          >
            Create PO
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {purchaseOrders.map((po) => (
            <Grid item xs={12} key={po.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        {po.po_number}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Supplier: {po.supplier_name}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Created: {new Date(po.created_at).toLocaleDateString()}
                      </Typography>
                      {po.expected_delivery && (
                        <Typography variant="body2" color="textSecondary">
                          Expected Delivery: {new Date(po.expected_delivery).toLocaleDateString()}
                        </Typography>
                      )}
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Chip
                        label={po.status.charAt(0).toUpperCase() + po.status.slice(1)}
                        color={statusColors[po.status as keyof typeof statusColors] as any}
                        size="small"
                      />
                      <Typography variant="h6" color="primary">
                        {formatCurrency(po.total_amount)}
                      </Typography>
                    </Box>
                  </Box>

                  {po.items && po.items.length > 0 && (
                    <Accordion>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography variant="subtitle1">
                          Items ({po.items.length})
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell>Product</TableCell>
                              <TableCell>Quantity</TableCell>
                              <TableCell>Unit Price</TableCell>
                              <TableCell>Total</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {po.items.map((item, index) => (
                              <TableRow key={index}>
                                <TableCell>{item.product_name}</TableCell>
                                <TableCell>{item.quantity}</TableCell>
                                <TableCell>{formatCurrency(item.unit_price)}</TableCell>
                                <TableCell>{formatCurrency(item.total_price)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </AccordionDetails>
                    </Accordion>
                  )}

                  <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                    <Box>
                      {po.status === 'pending' && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<CheckCircle />}
                          onClick={() => handleApprove(po.id)}
                        >
                          Approve
                        </Button>
                      )}
                      {po.status === 'approved' && (
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<LocalShipping />}
                          onClick={() => handleReceive(po.id)}
                        >
                          Receive
                        </Button>
                      )}
                    </Box>
                    <Box>
                      <IconButton
                        size="small"
                        onClick={() => handleEdit(po)}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(po.id)}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {purchaseOrders.length === 0 && (
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="textSecondary">
              No purchase orders found
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setDialogOpen(true)}
              sx={{ mt: 2 }}
            >
              Create Your First Purchase Order
            </Button>
          </Box>
        )}
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="lg" fullWidth>
        <DialogTitle>
          {editingPO ? 'Edit Purchase Order' : 'Create Purchase Order'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Supplier</InputLabel>
                  <Select
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    label="Supplier"
                  >
                    {suppliers.map((supplier) => (
                      <MenuItem key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Expected Delivery"
                  type="date"
                  value={formData.expected_delivery}
                  onChange={(e) => setFormData({ ...formData, expected_delivery: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">Items</Typography>
                  <Button
                    variant="outlined"
                    startIcon={<Add />}
                    onClick={addItem}
                  >
                    Add Item
                  </Button>
                </Box>
                {formData.items.map((item, index) => (
                  <Card key={index} sx={{ mb: 2 }}>
                    <CardContent>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={4}>
                          <FormControl fullWidth required>
                            <InputLabel>Product</InputLabel>
                            <Select
                              value={item.product}
                              onChange={(e) => updateItem(index, 'product', e.target.value)}
                              label="Product"
                            >
                              {products.map((product) => (
                                <MenuItem key={product.id} value={product.id}>
                                  {product.name} (SKU: {product.sku})
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <TextField
                            fullWidth
                            label="Quantity"
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                            required
                            inputProps={{ min: 1 }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <TextField
                            fullWidth
                            label="Unit Price"
                            type="number"
                            value={item.unit_price}
                            onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                            required
                            inputProps={{ min: 0, step: 0.01 }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={2}>
                          <Box display="flex" alignItems="center" height="100%">
                            <Typography variant="h6" color="primary">
                              {formatCurrency(item.quantity * item.unit_price)}
                            </Typography>
                            <IconButton
                              color="error"
                              onClick={() => removeItem(index)}
                              sx={{ ml: 1 }}
                            >
                              <Delete />
                            </IconButton>
                          </Box>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                ))}
                {formData.items.length > 0 && (
                  <Box display="flex" justifyContent="flex-end" mt={2}>
                    <Typography variant="h6">
                      Total: {formatCurrency(getTotalAmount())}
                    </Typography>
                  </Box>
                )}
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingPO ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default PurchaseOrders;
