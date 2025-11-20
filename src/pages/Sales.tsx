import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Stack, MenuItem, Alert } from '@mui/material';
import apiService from '../services/api';

interface SalesOrder {
  id: number;
  order_number: string;
  customer: number;
  customer_name: string;
  status: string;
  total_amount: number;
  created_at: string;
}

const Sales: React.FC = () => {
  const [rows, setRows] = useState<SalesOrder[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<{customer?: number; product?: number; quantity?: number; unit_price?: number}>({});

  const load = async () => {
    setError(null);
    try {
      const data = await apiService.getSalesOrders();
      setRows(data);
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to load sales');
    }
  };

  const loadRefs = async () => {
    try {
      const [cs, ps] = await Promise.all([apiService.getCustomers(), apiService.getProducts()]);
      setCustomers(cs);
      setProducts(ps);
    } catch {}
  };

  useEffect(() => { load(); loadRefs(); }, []);

  const handleSave = async () => {
    if (!form.customer || !form.product || !form.quantity || !form.unit_price) return;
    setSaving(true);
    try {
      await apiService.createSalesOrder({
        customer: form.customer,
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
        <Typography variant="h4">Sales</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>New Sale</Button>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Order #</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell align="right">Created</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(r => (
              <TableRow key={r.id} hover>
                <TableCell>{r.order_number}</TableCell>
                <TableCell>{r.customer_name}</TableCell>
                <TableCell>{r.status}</TableCell>
                <TableCell align="right">{r.total_amount}</TableCell>
                <TableCell align="right">{new Date(r.created_at).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Sale</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField select label="Customer" value={form.customer || ''} onChange={e => setForm({ ...form, customer: Number(e.target.value) })} fullWidth>
              {customers.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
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

export default Sales;
