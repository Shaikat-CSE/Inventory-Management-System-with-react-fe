import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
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
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Straighten,
} from '@mui/icons-material';
import { Unit } from '../types';
import apiService from '../services/api';


const Units: React.FC = () => {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    symbol: '',
    unit_type: 'count' as Unit['unit_type'],
    conversion_factor: 1,
    base_unit: '',
    is_active: true,
  });

  const unitTypes = [
    { value: 'weight', label: 'Weight' },
    { value: 'volume', label: 'Volume' },
    { value: 'length', label: 'Length' },
    { value: 'area', label: 'Area' },
    { value: 'count', label: 'Count' },
    { value: 'time', label: 'Time' },
  ];

  useEffect(() => {
    fetchUnits();
  }, []);

  const fetchUnits = async () => {
    try {
      const data = await apiService.getUnits();
      setUnits(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load units');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        base_unit: formData.base_unit ? parseInt(formData.base_unit) : undefined,
      };
      
      if (editingUnit) {
        await apiService.updateUnit(editingUnit.id, submitData);
        setUnits(units.map(unit => 
          unit.id === editingUnit.id ? { ...unit, ...submitData } : unit
        ));
      } else {
        const newUnit = await apiService.createUnit(submitData);
        setUnits([...units, newUnit]);
      }
      handleCloseDialog();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save unit');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this unit?')) return;
    
    try {
      await apiService.deleteUnit(id);
      setUnits(units.filter(unit => unit.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete unit');
    }
  };

  const handleEdit = (unit: Unit) => {
    setEditingUnit(unit);
    setFormData({
      name: unit.name,
      symbol: unit.symbol,
      unit_type: unit.unit_type,
      conversion_factor: unit.conversion_factor,
      base_unit: unit.base_unit?.toString() || '',
      is_active: unit.is_active,
    });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingUnit(null);
    setFormData({
      name: '',
      symbol: '',
      unit_type: 'count',
      conversion_factor: 1,
      base_unit: '',
      is_active: true,
    });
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
            Units of Measurement
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setDialogOpen(true)}
          >
            Add Unit
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Unit</TableCell>
                <TableCell>Symbol</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Conversion Factor</TableCell>
                <TableCell>Base Unit</TableCell>
                <TableCell>Products</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {units.map((unit) => (
                <TableRow key={unit.id}>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Straighten sx={{ mr: 1, color: 'primary.main' }} />
                      {unit.name}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip label={unit.symbol} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={unitTypes.find(t => t.value === unit.unit_type)?.label || unit.unit_type}
                      size="small" 
                      color="primary" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {unit.conversion_factor}
                  </TableCell>
                  <TableCell>
                    {unit.base_unit ? 
                      units.find(u => u.id === unit.base_unit)?.name || 'Unknown' : 
                      'Base Unit'
                    }
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={unit.product_count || 0} 
                      size="small" 
                      color="secondary" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={unit.is_active ? 'Active' : 'Inactive'}
                      color={unit.is_active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(unit)}
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDelete(unit.id)}
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {units.length === 0 && (
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="textSecondary">
              No units found
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setDialogOpen(true)}
              sx={{ mt: 2 }}
            >
              Add Your First Unit
            </Button>
          </Box>
        )}
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingUnit ? 'Edit Unit' : 'Add New Unit'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Unit Name"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <TextField
              margin="dense"
              label="Symbol"
              fullWidth
              variant="outlined"
              value={formData.symbol}
              onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
              required
            />
            <FormControl fullWidth margin="dense">
              <InputLabel>Unit Type</InputLabel>
              <Select
                value={formData.unit_type}
                onChange={(e) => setFormData({ ...formData, unit_type: e.target.value as Unit['unit_type'] })}
                label="Unit Type"
              >
                {unitTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              margin="dense"
              label="Conversion Factor"
              type="number"
              fullWidth
              variant="outlined"
              value={formData.conversion_factor}
              onChange={(e) => setFormData({ ...formData, conversion_factor: parseFloat(e.target.value) || 1 })}
              inputProps={{ min: 0.0001, step: 0.0001 }}
            />
            <FormControl fullWidth margin="dense">
              <InputLabel>Base Unit (Optional)</InputLabel>
              <Select
                value={formData.base_unit}
                onChange={(e) => setFormData({ ...formData, base_unit: e.target.value })}
                label="Base Unit (Optional)"
              >
                <MenuItem value="">No Base Unit</MenuItem>
                {units
                  .filter(unit => unit.unit_type === formData.unit_type && unit.id !== editingUnit?.id)
                  .map((unit) => (
                    <MenuItem key={unit.id} value={unit.id.toString()}>
                      {unit.name} ({unit.symbol})
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingUnit ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default Units;
