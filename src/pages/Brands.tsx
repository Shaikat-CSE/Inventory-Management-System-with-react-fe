import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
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
  Avatar,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  BrandingWatermark,
} from '@mui/icons-material';
import { Brand } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/api';


const Brands: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const { user } = useAuth();
  const { store } = useStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website: '',
    is_active: true,
  });

  useEffect(() => {
    // Ensure a store is selected for non super-admins
    if (user && user.role !== 'super_admin' && !store.id) {
      navigate('/select-business', { replace: true });
      return;
    }
    fetchBrands();
  }, [user?.role, store.id]);

  const getErrorMessage = (err: any): string => {
    const data = err?.response?.data;
    if (!data) return err?.message || 'An error occurred';
    if (typeof data === 'string') return data;
    if (data.error) return data.error;
    if (data.detail) return data.detail;
    // Collect first error of known fields
    const fieldErrors: string[] = [];
    const pickFirst = (v: any) => Array.isArray(v) ? v[0] : (typeof v === 'string' ? v : 'Invalid value');
    ['name','website','description','non_field_errors'].forEach((k) => {
      if (data[k]) fieldErrors.push(`${k === 'non_field_errors' ? 'Error' : k.charAt(0).toUpperCase() + k.slice(1)}: ${pickFirst(data[k])}`);
    });
    if (fieldErrors.length) return fieldErrors.join('\n');
    return 'Request failed. Please try again.';
  };

  const fetchBrands = async () => {
    try {
      const data = await apiService.getBrands();
      setBrands(data);
    } catch (err: any) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const canCreate = user?.role !== 'super_admin' || !!store.id;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!canCreate) {
        setError('Please select a store before creating brands.');
        return;
      }

      if (editingBrand) {
        await apiService.updateBrand(editingBrand.id, formData);
        setBrands(brands.map(brand => 
          brand.id === editingBrand.id ? { ...brand, ...formData } : brand
        ));
      } else {
        const newBrand = await apiService.createBrand(formData);
        setBrands([...brands, newBrand]);
      }
      handleCloseDialog();
    } catch (err: any) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this brand?')) return;
    
    try {
      await apiService.deleteBrand(id);
      setBrands(brands.filter(brand => brand.id !== id));
    } catch (err: any) {
      setError(getErrorMessage(err));
    }
  };

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      description: brand.description || '',
      website: brand.website || '',
      is_active: brand.is_active,
    });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingBrand(null);
    setFormData({
      name: '',
      description: '',
      website: '',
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
            Brands
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setDialogOpen(true)}
          >
            Add Brand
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
                <TableCell>Brand</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Website</TableCell>
                <TableCell>Products</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {brands.map((brand) => (
                <TableRow key={brand.id}>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                        <BrandingWatermark />
                      </Avatar>
                      {brand.name}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {brand.description || '-'}
                  </TableCell>
                  <TableCell>
                    {brand.website ? (
                      <Button
                        size="small"
                        href={brand.website}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit Website
                      </Button>
                    ) : '-'}
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={brand.product_count || 0} 
                      size="small" 
                      color="primary" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={brand.is_active ? 'Active' : 'Inactive'}
                      color={brand.is_active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(brand.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(brand)}
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDelete(brand.id)}
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {brands.length === 0 && (
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="textSecondary">
              No brands found
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setDialogOpen(true)}
              sx={{ mt: 2 }}
            >
              Add Your First Brand
            </Button>
          </Box>
        )}
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingBrand ? 'Edit Brand' : 'Add New Brand'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Brand Name"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <TextField
              margin="dense"
              label="Description"
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <TextField
              margin="dense"
              label="Website URL"
              fullWidth
              variant="outlined"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              placeholder="https://example.com"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingBrand ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default Brands;
