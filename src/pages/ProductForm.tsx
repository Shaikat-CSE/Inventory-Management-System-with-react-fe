import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Switch,
  FormControlLabel,
  Divider,
  Skeleton,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { Category, Brand, Unit } from '../types';
import apiService from '../services/api';


const ProductForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  
  const [formData, setFormData] = useState({
    category: '',
    brand: '',
    unit: '',
    name: '',
    sku: '',
    barcode: '',
    description: '',
    price: 0,
    cost_price: 0,
    quantity: 0,
    reorder_level: 10,
    max_stock_level: 1000,
    weight: '',
    dimensions: '',
    color: '',
    size: '',
    is_active: true,
    is_taxable: true,
    tax_rate: 0,
  });

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      await fetchData();
      if (mounted && isEdit) {
        await fetchProduct();
      }
      mounted && setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, [id, isEdit]);

  const fetchData = async () => {
    try {
      const [categoriesData, brandsData, unitsData] = await Promise.all([
        apiService.getCategories(),
        apiService.getBrands(),
        apiService.getUnits(),
      ]);
      setCategories(categoriesData);
      setBrands(brandsData);
      setUnits(unitsData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load data');
    }
  };

  const fetchProduct = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const product = await apiService.getProducts().then(products => 
        products.find(p => p.id === parseInt(id))
      );
      
      if (product) {
        setFormData({
          category: product.category.toString(),
          brand: product.brand?.toString() || '',
          unit: product.unit?.toString() || '',
          name: product.name,
          sku: product.sku,
          barcode: product.barcode || '',
          description: product.description || '',
          price: product.price,
          cost_price: product.cost_price,
          quantity: product.quantity,
          reorder_level: product.reorder_level,
          max_stock_level: product.max_stock_level,
          weight: product.weight?.toString() || '',
          dimensions: product.dimensions || '',
          color: product.color || '',
          size: product.size || '',
          is_active: product.is_active,
          is_taxable: product.is_taxable,
          tax_rate: product.tax_rate,
        });
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const submitData = {
        ...formData,
        category: parseInt(formData.category),
        brand: formData.brand ? parseInt(formData.brand) : undefined,
        unit: formData.unit ? parseInt(formData.unit) : undefined,
        price: parseFloat(formData.price.toString()),
        cost_price: parseFloat(formData.cost_price.toString()),
        quantity: parseInt(formData.quantity.toString()),
        reorder_level: parseInt(formData.reorder_level.toString()),
        max_stock_level: parseInt(formData.max_stock_level.toString()),
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        tax_rate: parseFloat(formData.tax_rate.toString()),
      };

      if (isEdit) {
        await apiService.updateProduct(parseInt(id!), submitData);
      } else {
        await apiService.createProduct(submitData);
      }
      
      navigate('/products');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const loadingSkeleton = (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Grid container spacing={3}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid item xs={12} sm={6} key={i}>
              <Skeleton variant="rounded" height={48} />
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );

  return (
    <>
      <Box>
        <Typography variant="h4" gutterBottom>
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                {/* Basic Information */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Basic Information
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                {loading && (
                  <Grid item xs={12}>
                    {loadingSkeleton}
                  </Grid>
                )}

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Product Name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    required
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="SKU"
                    value={formData.sku}
                    onChange={(e) => handleChange('sku', e.target.value)}
                    required
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Barcode"
                    value={formData.barcode}
                    onChange={(e) => handleChange('barcode', e.target.value)}
                    helperText="Leave empty to auto-generate"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={formData.category}
                      onChange={(e) => handleChange('category', e.target.value)}
                      label="Category"
                    >
                      {categories.map((category) => (
                        <MenuItem key={category.id} value={category.id}>
                          {category.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Brand</InputLabel>
                    <Select
                      value={formData.brand}
                      onChange={(e) => handleChange('brand', e.target.value)}
                      label="Brand"
                    >
                      <MenuItem value="">No Brand</MenuItem>
                      {brands.map((brand) => (
                        <MenuItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Unit</InputLabel>
                    <Select
                      value={formData.unit}
                      onChange={(e) => handleChange('unit', e.target.value)}
                      label="Unit"
                    >
                      <MenuItem value="">No Unit</MenuItem>
                      {units.map((unit) => (
                        <MenuItem key={unit.id} value={unit.id}>
                          {unit.name} ({unit.symbol})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    multiline
                    rows={3}
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                  />
                </Grid>

                {/* Pricing */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Pricing
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Selling Price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleChange('price', parseFloat(e.target.value) || 0)}
                    required
                    inputProps={{ min: 0, step: 0.01 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Cost Price"
                    type="number"
                    value={formData.cost_price}
                    onChange={(e) => handleChange('cost_price', parseFloat(e.target.value) || 0)}
                    required
                    inputProps={{ min: 0, step: 0.01 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.is_taxable}
                        onChange={(e) => handleChange('is_taxable', e.target.checked)}
                      />
                    }
                    label="Taxable"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Tax Rate (%)"
                    type="number"
                    value={formData.tax_rate}
                    onChange={(e) => handleChange('tax_rate', parseFloat(e.target.value) || 0)}
                    inputProps={{ min: 0, max: 100, step: 0.01 }}
                    disabled={!formData.is_taxable}
                  />
                </Grid>

                {/* Inventory */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Inventory
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Initial Quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => handleChange('quantity', parseInt(e.target.value) || 0)}
                    inputProps={{ min: 0 }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Reorder Level"
                    type="number"
                    value={formData.reorder_level}
                    onChange={(e) => handleChange('reorder_level', parseInt(e.target.value) || 10)}
                    required
                    inputProps={{ min: 0 }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Max Stock Level"
                    type="number"
                    value={formData.max_stock_level}
                    onChange={(e) => handleChange('max_stock_level', parseInt(e.target.value) || 1000)}
                    required
                    inputProps={{ min: 0 }}
                  />
                </Grid>

                {/* Product Details */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Product Details
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Weight"
                    type="number"
                    value={formData.weight}
                    onChange={(e) => handleChange('weight', e.target.value)}
                    inputProps={{ min: 0, step: 0.001 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Dimensions (LxWxH)"
                    value={formData.dimensions}
                    onChange={(e) => handleChange('dimensions', e.target.value)}
                    placeholder="e.g., 10x5x2"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Color"
                    value={formData.color}
                    onChange={(e) => handleChange('color', e.target.value)}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Size"
                    value={formData.size}
                    onChange={(e) => handleChange('size', e.target.value)}
                  />
                </Grid>

                {/* Status */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Status
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.is_active}
                        onChange={(e) => handleChange('is_active', e.target.checked)}
                      />
                    }
                    label="Active"
                  />
                </Grid>

                {/* Actions */}
                <Grid item xs={12}>
                  <Box display="flex" gap={2} justifyContent="flex-end" sx={{ mt: 3 }}>
                    <Button
                      variant="outlined"
                      onClick={() => navigate('/products')}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={loading}
                    >
                      {loading ? <CircularProgress size={24} /> : (isEdit ? 'Update' : 'Create')}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Box>
    </>
  );
};

export default ProductForm;
