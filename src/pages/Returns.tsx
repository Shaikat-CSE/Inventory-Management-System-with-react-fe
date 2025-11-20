import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Stack, MenuItem, Alert } from '@mui/material';
import apiService from '../services/api';

interface SalesReturn {
  id: number;
  return_number: string;
  sales_order: number;
  sales_order_number: string;
  total_amount: number;
  created_at: string;
}

const Returns: React.FC = () => {
  const [rows, setRows] = useState<SalesReturn[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<{sales_order?: number; product?: number; quantity?: number; unit_price?: number}>({});

  const load = async () => {
    setError(null);
    try {
      const data = await apiService.getSalesReturns();
      setRows(data);
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to load returns');
    }
  };

  const loadRefs = async () => {
    try {
      const [os, ps] = await Promise.all([apiService.getSalesOrders(), apiService.getProducts()]);
      setOrders(os);
      setProducts(ps);
    } catch {}
  };

  useEffect(() => { load(); loadRefs(); }, []);

  const handleSave = async () => {
    if (!form.sales_order || !form.product || !form.quantity || !form.unit_price) return;
    setSaving(true);
    try {
      await apiService.createSalesReturn({
        sales_order: form.sales_order,
        items: [
          { product: form.product, quantity: form.quantity, unit_price: form.unit_price }
        ]
      });
      setOpen(false);
      setForm({});
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Returns</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>New Return</Button>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Return #</TableCell>
              <TableCell>Sales Order</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell align="right">Created</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(r => (
              <TableRow key={r.id} hover>
                <TableCell>{r.return_number}</TableCell>
                <TableCell>{r.sales_order_number}</TableCell>
                <TableCell align="right">{r.total_amount}</TableCell>
                <TableCell align="right">{new Date(r.created_at).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Return</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField select label="Sales Order" value={form.sales_order || ''} onChange={e => setForm({ ...form, sales_order: Number(e.target.value) })} fullWidth>
              {orders.map(o => <MenuItem key={o.id} value={o.id}>{o.order_number}</MenuItem>)}
            </TextField>
            <TextField select label="Product" value={form.product || ''} onChange={e => setForm({ ...form, product: Number(e.target.value) })} fullWidth>
              {products.map(p => <MenuItem key={p.id} value={p.id}>{p.name} ({p.sku})</MenuItem>)}
            </TextField>
            <TextField type="number" label="Quantity" value={form.quantity || ''} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} fullWidth />
            <TextField type="number" label="Unit Price" value={form.unit_price || ''} onChange={e => setForm({ ...form, unit_price: Number(e.target.value) })} fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving} variant="contained">{saving ? 'Saving...' : 'Save'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Returns;
