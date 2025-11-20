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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  CircularProgress,
  Fab,
  Tooltip,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  QrCodeScanner,
  Warning,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import { Product, Category, Brand, Unit, ProductSearchParams } from '../types';
import apiService from '../services/api';
import { formatCurrency, formatPercent } from '../utils/format';

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchParams, setSearchParams] = useState<ProductSearchParams>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsData, categoriesData, brandsData, unitsData] = await Promise.all([
        apiService.getProducts(),
        apiService.getCategories(),
        apiService.getBrands(),
        apiService.getUnits(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
      setBrands(brandsData);
      setUnits(unitsData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const results = await apiService.searchProducts(searchParams);
      setProducts(results);
      setSearchOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    
    try {
      await apiService.deleteProduct(productToDelete.id);
      setProducts(products.filter(p => p.id !== productToDelete.id));
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete product');
    }
  };

  const getStockStatusChip = (product: Product) => {
    if (product.is_out_of_stock) {
      return <Chip label="Out of Stock" color="error" size="small" />;
    } else if (product.is_low_stock) {
      return <Chip label="Low Stock" color="warning" size="small" />;
    } else {
      return <Chip label="In Stock" color="success" size="small" />;
    }
  };

  if (loading && products.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" gutterBottom>
            Products
          </Typography>
          <Box>
            <Button
              variant="outlined"
              startIcon={<Search />}
              onClick={() => setSearchOpen(true)}
              sx={{ mr: 2 }}
            >
              Search
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => window.location.href = '/products/new'}
            >
              Add Product
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h6" component="h2" noWrap>
                      {product.name}
                    </Typography>
                    {getStockStatusChip(product)}
                  </Box>
                  
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    SKU: {product.sku}
                  </Typography>
                  
                  {product.barcode && (
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      Barcode: {product.barcode}
                    </Typography>
                  )}
                  
                  <Typography variant="body2" color="textSecondary" gutterBottom>
                    Category: {product.category_name}
                  </Typography>
                  
                  {product.brand_name && (
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      Brand: {product.brand_name}
                    </Typography>
                  )}
                  
                  <Box display="flex" justifyContent="space-between" mt={2}>
                    <Typography variant="h6" color="primary">
                      {formatCurrency(product.price)}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Qty: {product.quantity}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" justifyContent="space-between" mt={1}>
                    <Typography variant="body2" color="textSecondary">
                      Cost: {formatCurrency(product.cost_price)}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Margin: {formatPercent(product.margin, 1)}
                    </Typography>
                  </Box>
                </CardContent>
                
                <Box p={2} pt={0}>
                  <Box display="flex" justifyContent="space-between">
                    <Button
                      size="small"
                      startIcon={<Edit />}
                      onClick={() => window.location.href = `/products/${product.id}/edit`}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      startIcon={<QrCodeScanner />}
                      onClick={() => window.location.href = `/products/${product.id}/barcode`}
                    >
                      Barcode
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      startIcon={<Delete />}
                      onClick={() => {
                        setProductToDelete(product);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      Delete
                    </Button>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>

        {products.length === 0 && !loading && (
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="textSecondary">
              No products found
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => window.location.href = '/products/new'}
              sx={{ mt: 2 }}
            >
              Add Your First Product
            </Button>
          </Box>
        )}
      </Box>

      {/* Search Dialog */}
      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Search Products</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Search Query"
                value={searchParams.query || ''}
                onChange={(e) => setSearchParams({ ...searchParams, query: e.target.value })}
                placeholder="Search by name, SKU, barcode, or description"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={searchParams.category || ''}
                  onChange={(e) => setSearchParams({ ...searchParams, category: e.target.value as number })}
                >
                  <MenuItem value="">All Categories</MenuItem>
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
                  value={searchParams.brand || ''}
                  onChange={(e) => setSearchParams({ ...searchParams, brand: e.target.value as number })}
                >
                  <MenuItem value="">All Brands</MenuItem>
                  {brands.map((brand) => (
                    <MenuItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Barcode"
                value={searchParams.barcode || ''}
                onChange={(e) => setSearchParams({ ...searchParams, barcode: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Stock Status</InputLabel>
                <Select
                  value={searchParams.low_stock_only ? 'low' : searchParams.out_of_stock_only ? 'out' : ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSearchParams({
                      ...searchParams,
                      low_stock_only: value === 'low',
                      out_of_stock_only: value === 'out'
                    });
                  }}
                >
                  <MenuItem value="">All Products</MenuItem>
                  <MenuItem value="low">Low Stock Only</MenuItem>
                  <MenuItem value="out">Out of Stock Only</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={searchParams.is_active === undefined ? '' : searchParams.is_active}
                  onChange={(e) => setSearchParams({ ...searchParams, is_active: e.target.value as boolean })}
                >
                  <MenuItem value="">All Status</MenuItem>
                  <MenuItem value={true}>Active</MenuItem>
                  <MenuItem value={false}>Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSearchOpen(false)}>Cancel</Button>
          <Button onClick={handleSearch} variant="contained">
            Search
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Product</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{productToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Products;
