import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Stack, MenuItem, Alert } from '@mui/material';
import apiService from '../services/api';

interface UserRow {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: 'super_admin' | 'admin' | 'manager' | 'staff';
  is_active: boolean;
}

const Users: React.FC = () => {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({ email: '', first_name: '', last_name: '', role: 'staff', password: '', confirm_password: '' });

  const load = async () => {
    setError(null);
    try {
      const data = await apiService.getUsers();
      setRows(data as any);
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to load users');
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (form.id) {
        const { password, confirm_password, ...rest } = form;
        await apiService.updateUser(form.id, rest);
      } else {
        await apiService.createUser(form);
      }
      setOpen(false);
      setForm({ email: '', first_name: '', last_name: '', role: 'staff', password: '', confirm_password: '' });
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to save user');
    } finally { setSaving(false); }
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">User Management</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>New User</Button>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Email</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.email}</TableCell>
                <TableCell>{r.first_name} {r.last_name}</TableCell>
                <TableCell>{r.role}</TableCell>
                <TableCell>{r.is_active ? 'Active' : 'Inactive'}</TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => { setForm(r); setOpen(true); }}>Edit</Button>
                  <Button size="small" onClick={async () => { await apiService.activateUser(r.id); await load(); }}>{r.is_active ? 'Deactivate' : 'Activate'}</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{form.id ? 'Edit User' : 'New User'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField label="Email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} fullWidth />
            <TextField label="First Name" value={form.first_name || ''} onChange={(e) => setForm({ ...form, first_name: e.target.value })} fullWidth />
            <TextField label="Last Name" value={form.last_name || ''} onChange={(e) => setForm({ ...form, last_name: e.target.value })} fullWidth />
            <TextField select label="Role" value={form.role || 'staff'} onChange={(e) => setForm({ ...form, role: e.target.value })} fullWidth>
              <MenuItem value="super_admin">Super Admin</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="manager">Manager</MenuItem>
              <MenuItem value="staff">Staff</MenuItem>
            </TextField>
            {!form.id && (
              <>
                <TextField type="password" label="Password" value={form.password || ''} onChange={(e) => setForm({ ...form, password: e.target.value })} fullWidth />
                <TextField type="password" label="Confirm Password" value={form.confirm_password || ''} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} fullWidth />
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;
