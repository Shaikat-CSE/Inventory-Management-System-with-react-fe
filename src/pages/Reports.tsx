import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, Tabs, Tab, Grid, TextField, MenuItem, Table, TableHead, TableRow, TableCell, TableBody, Paper, Alert, Button } from '@mui/material';
import apiService from '../services/api';

interface PeriodRow {
  period: string;
  in_qty: number;
  out_qty: number;
  adjustment_qty: number;
  return_qty: number;
  transfer_qty: number;
  damage_qty: number;
  expired_qty: number;
  value_in: number;
  value_out: number;
}

interface StockValuationRow {
  category_id: number;
  category_name: string;
  product_count: number;
  total_quantity: number;
  total_cost: number;
  total_sale: number;
  potential_margin: number;
}

interface SupplierSpendRow {
  supplier_id: number;
  supplier_name: string;
  orders: number;
  total_amount: number;
}

const currency = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n || 0);

const Reports: React.FC = () => {
  const [tab, setTab] = useState(0);

  // common filters
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // movements summary
  const [interval, setInterval] = useState<'day' | 'month'>('day');
  const [movementRows, setMovementRows] = useState<PeriodRow[]>([]);
  const [movementLoading, setMovementLoading] = useState(false);
  const [movementError, setMovementError] = useState<string | null>(null);

  // stock valuation
  const [valuationRows, setValuationRows] = useState<StockValuationRow[]>([]);
  const [valuationTotals, setValuationTotals] = useState<any | null>(null);
  const [valuationLoading, setValuationLoading] = useState(false);
  const [valuationError, setValuationError] = useState<string | null>(null);

  // top products
  const [direction, setDirection] = useState<'in' | 'out'>('out');
  const [limit, setLimit] = useState<number>(10);
  const [topRows, setTopRows] = useState<any[]>([]);
  const [topLoading, setTopLoading] = useState(false);
  const [topError, setTopError] = useState<string | null>(null);

  // supplier spend
  const [supplierRows, setSupplierRows] = useState<SupplierSpendRow[]>([]);
  const [supplierTotals, setSupplierTotals] = useState<any | null>(null);
  const [supplierLoading, setSupplierLoading] = useState(false);
  const [supplierError, setSupplierError] = useState<string | null>(null);

  const fetchMovements = async () => {
    setMovementLoading(true); setMovementError(null);
    try {
      const rows = await apiService.getReportMovementsSummary({ start_date: startDate, end_date: endDate, interval });
      setMovementRows(rows);
    } catch (e: any) {
      setMovementError(e?.response?.data?.error || e.message || 'Failed to load');
    } finally { setMovementLoading(false); }
  };

  const fetchValuation = async () => {
    setValuationLoading(true); setValuationError(null);
    try {
      const { rows, totals } = await apiService.getReportStockValuation();
      setValuationRows(rows);
      setValuationTotals(totals);
    } catch (e: any) {
      setValuationError(e?.response?.data?.error || e.message || 'Failed to load');
    } finally { setValuationLoading(false); }
  };

  const fetchTop = async () => {
    setTopLoading(true); setTopError(null);
    try {
      const rows = await apiService.getReportTopProducts({ start_date: startDate, end_date: endDate, direction, limit });
      setTopRows(rows);
    } catch (e: any) {
      setTopError(e?.response?.data?.error || e.message || 'Failed to load');
    } finally { setTopLoading(false); }
  };

  const fetchSupplier = async () => {
    setSupplierLoading(true); setSupplierError(null);
    try {
      const { rows, totals } = await apiService.getReportSupplierSpend({ start_date: startDate, end_date: endDate });
      setSupplierRows(rows);
      setSupplierTotals(totals);
    } catch (e: any) {
      setSupplierError(e?.response?.data?.error || e.message || 'Failed to load');
    } finally { setSupplierLoading(false); }
  };

  useEffect(() => {
    // initial loads
    fetchMovements();
    fetchValuation();
    fetchTop();
    fetchSupplier();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabChange = (_: any, v: number) => setTab(v);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Reports</Typography>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            {tab === 0 && (
              <Grid item xs={12} sm={6} md={3}>
                <TextField select label="Interval" value={interval} onChange={(e) => setInterval(e.target.value as any)} fullWidth>
                  <MenuItem value="day">Day</MenuItem>
                  <MenuItem value="month">Month</MenuItem>
                </TextField>
              </Grid>
            )}
            {tab === 2 && (
              <>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField select label="Direction" value={direction} onChange={(e) => setDirection(e.target.value as any)} fullWidth>
                    <MenuItem value="out">Stock Out</MenuItem>
                    <MenuItem value="in">Stock In</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField type="number" label="Limit" value={limit} onChange={(e) => setLimit(Number(e.target.value))} fullWidth />
                </Grid>
              </>
            )}
            <Grid item xs={12}>
              <Box display="flex" gap={1}>
                <TextField
                  select
                  label="Quick Range"
                  value=""
                  onChange={(e) => {
                    const v = e.target.value;
                    const today = new Date();
                    const toISO = (d: Date) => d.toISOString().slice(0,10);
                    if (v === 'today') {
                      const s = new Date();
                      setStartDate(toISO(s)); setEndDate(toISO(today));
                    } else if (v === '7d') {
                      const s = new Date(); s.setDate(today.getDate()-6);
                      setStartDate(toISO(s)); setEndDate(toISO(today));
                    } else if (v === '30d') {
                      const s = new Date(); s.setDate(today.getDate()-29);
                      setStartDate(toISO(s)); setEndDate(toISO(today));
                    } else if (v === 'mtd') {
                      const s = new Date(today.getFullYear(), today.getMonth(), 1);
                      setStartDate(toISO(s)); setEndDate(toISO(today));
                    }
                  }}
                  sx={{ width: 200 }}
                >
                  <MenuItem value="">Custom</MenuItem>
                  <MenuItem value="today">Today</MenuItem>
                  <MenuItem value="7d">Last 7 days</MenuItem>
                  <MenuItem value="30d">Last 30 days</MenuItem>
                  <MenuItem value="mtd">Month to date</MenuItem>
                </TextField>
                <Button
                  variant="contained"
                  onClick={() => {
                    if (tab === 0) fetchMovements();
                    if (tab === 1) fetchValuation();
                    if (tab === 2) fetchTop();
                    if (tab === 3) fetchSupplier();
                  }}
                >
                  Apply
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Tabs value={tab} onChange={handleTabChange} sx={{ mb: 2 }}>
        <Tab label="Movements Summary" />
        <Tab label="Stock Valuation" />
        <Tab label="Top Products" />
        <Tab label="Supplier Spend" />
      </Tabs>

      {tab === 0 && (
        <Paper>
          {movementError && <Alert severity="error">{movementError}</Alert>}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Period</TableCell>
                <TableCell align="right">In Qty</TableCell>
                <TableCell align="right">Out Qty</TableCell>
                <TableCell align="right">Adj Qty</TableCell>
                <TableCell align="right">Return Qty</TableCell>
                <TableCell align="right">Transfer Qty</TableCell>
                <TableCell align="right">Damage Qty</TableCell>
                <TableCell align="right">Expired Qty</TableCell>
                <TableCell align="right">Value In</TableCell>
                <TableCell align="right">Value Out</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {movementRows.map((r) => (
                <TableRow key={r.period}>
                  <TableCell>{r.period}</TableCell>
                  <TableCell align="right">{r.in_qty}</TableCell>
                  <TableCell align="right">{r.out_qty}</TableCell>
                  <TableCell align="right">{r.adjustment_qty}</TableCell>
                  <TableCell align="right">{r.return_qty}</TableCell>
                  <TableCell align="right">{r.transfer_qty}</TableCell>
                  <TableCell align="right">{r.damage_qty}</TableCell>
                  <TableCell align="right">{r.expired_qty}</TableCell>
                  <TableCell align="right">{currency(r.value_in)}</TableCell>
                  <TableCell align="right">{currency(r.value_out)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      {tab === 1 && (
        <Paper>
          {valuationError && <Alert severity="error">{valuationError}</Alert>}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Category</TableCell>
                <TableCell align="right">Products</TableCell>
                <TableCell align="right">Quantity</TableCell>
                <TableCell align="right">Cost Value</TableCell>
                <TableCell align="right">Sale Value</TableCell>
                <TableCell align="right">Potential Margin</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {valuationRows.map((r) => (
                <TableRow key={r.category_id}>
                  <TableCell>{r.category_name}</TableCell>
                  <TableCell align="right">{r.product_count}</TableCell>
                  <TableCell align="right">{r.total_quantity}</TableCell>
                  <TableCell align="right">{currency(r.total_cost)}</TableCell>
                  <TableCell align="right">{currency(r.total_sale)}</TableCell>
                  <TableCell align="right">{currency(r.potential_margin)}</TableCell>
                </TableRow>
              ))}
              {valuationTotals && (
                <TableRow>
                  <TableCell><strong>Totals</strong></TableCell>
                  <TableCell align="right"><strong>{valuationTotals.product_count}</strong></TableCell>
                  <TableCell align="right"><strong>{valuationTotals.total_quantity}</strong></TableCell>
                  <TableCell align="right"><strong>{currency(valuationTotals.total_cost)}</strong></TableCell>
                  <TableCell align="right"><strong>{currency(valuationTotals.total_sale)}</strong></TableCell>
                  <TableCell align="right"><strong>{currency(valuationTotals.potential_margin)}</strong></TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}

      {tab === 2 && (
        <Paper>
          {topError && <Alert severity="error">{topError}</Alert>}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell align="right">Total Qty</TableCell>
                <TableCell align="right">Total Value</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {topRows.map((r) => (
                <TableRow key={r.product_id}>
                  <TableCell>{r.product_name}</TableCell>
                  <TableCell>{r.sku}</TableCell>
                  <TableCell align="right">{r.total_qty}</TableCell>
                  <TableCell align="right">{currency(r.total_value)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      {tab === 3 && (
        <Paper>
          {supplierError && <Alert severity="error">{supplierError}</Alert>}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Supplier</TableCell>
                <TableCell align="right">Orders</TableCell>
                <TableCell align="right">Total Spend</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {supplierRows.map((r) => (
                <TableRow key={r.supplier_id}>
                  <TableCell>{r.supplier_name}</TableCell>
                  <TableCell align="right">{r.orders}</TableCell>
                  <TableCell align="right">{currency(r.total_amount)}</TableCell>
                </TableRow>
              ))}
              {supplierTotals && (
                <TableRow>
                  <TableCell><strong>Totals</strong></TableCell>
                  <TableCell align="right"><strong>{supplierTotals.orders}</strong></TableCell>
                  <TableCell align="right"><strong>{currency(supplierTotals.total_amount)}</strong></TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Box>
  );
};

export default Reports;
