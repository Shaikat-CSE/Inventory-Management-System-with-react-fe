import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  User, 
  Tenant, 
  Category, 
  Brand,
  Unit,
  Product, 
  StockMovement,
  Transaction, 
  Supplier, 
  PurchaseOrder,
  LoginCredentials,
  AuthResponse,
  InventoryStats,
  DashboardData,
  LowStockAlert,
  BarcodeScanResult,
  ProductSearchParams
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

class ApiService {
  private api: AxiosInstance;
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTtlMs = 5 * 60 * 1000; // 5 minutes
  
  private normalizeListResponse<T>(data: any): T[] {
    if (data && Array.isArray(data)) return data as T[];
    if (data && Array.isArray(data?.results)) return data.results as T[];
    return (data ?? []) as T[];
  }

  private getFromCache<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > this.cacheTtlMs) {
      this.cache.delete(key);
      return null;
    }
    return entry.data as T;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private clearCacheByPattern(pattern: string): void {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  // Clear all cache when store changes
  clearStoreCache(): void {
    this.cache.clear();
  }

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token and store header
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        const storeId = localStorage.getItem('store_id');
        if (storeId) {
          (config.headers as any)['X-Store-ID'] = storeId;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle token refresh and tenant errors
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config as any;

        // Handle tenant-related errors (missing/invalid store selection)
        const statusCode = error.response?.status;
        const rawMessage = error.response?.data?.error || error.response?.data?.detail ||
          (typeof error.response?.data === 'string' ? error.response.data : '');
        const msg = String(rawMessage || '').toLowerCase();
        const tenantSelectionIssue = (statusCode === 403 || statusCode === 400) && (
          msg.includes('tenant') ||
          msg.includes('store') ||
          msg.includes('x-store-id') ||
          msg.includes('no store selected')
        );
        if (tenantSelectionIssue) {
          // Clear store selection if tenant access is denied or missing
          localStorage.removeItem('store_id');
          localStorage.removeItem('store_name');
          this.clearStoreCache();
          // Redirect to business selector
          if (window.location.pathname !== '/select-business') {
            window.location.href = '/select-business';
          }
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
              const response = await axios.post(`${API_BASE_URL}/token/refresh/`, {
                refresh: refreshToken,
              });

              const { access } = response.data;
              localStorage.setItem('access_token', access);

              originalRequest.headers.Authorization = `Bearer ${access}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            // Refresh token failed, redirect to login
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
            localStorage.removeItem('store_id');
            localStorage.removeItem('store_name');
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Authentication
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/login/', credentials);
    return response.data;
  }

  async logout(): Promise<void> {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      await this.api.post('/auth/logout/', { refresh_token: refreshToken });
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }

  async getCurrentUser(): Promise<User> {
    const response: AxiosResponse<User> = await this.api.get('/current-user/');
    return response.data;
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await this.api.post('/auth/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
      confirm_password: newPassword,
    });
  }

  async forgotPassword(email: string): Promise<void> {
    await this.api.post('/auth/forgot-password/', { email });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await this.api.post('/auth/reset-password/', {
      token,
      new_password: newPassword,
      confirm_password: newPassword,
    });
  }

  // Tenants
  async getTenants(): Promise<Tenant[]> {
    const response: AxiosResponse<any> = await this.api.get('/tenants/');
    return this.normalizeListResponse<Tenant>(response.data);
  }

  async getMyStores(): Promise<Tenant[]> {
    const response: AxiosResponse<Tenant[]> = await this.api.get('/accounts/my-stores/');
    return response.data;
  }

  async createTenant(tenant: Partial<Tenant>): Promise<Tenant> {
    const response: AxiosResponse<Tenant> = await this.api.post('/tenants/', tenant);
    return response.data;
  }

  async updateTenant(id: number, tenant: Partial<Tenant>): Promise<Tenant> {
    const response: AxiosResponse<Tenant> = await this.api.put(`/tenants/${id}/`, tenant);
    return response.data;
  }

  async deleteTenant(id: number): Promise<void> {
    await this.api.delete(`/tenants/${id}/`);
  }

  // Users
  async getUsers(): Promise<User[]> {
    const response: AxiosResponse<User[]> = await this.api.get('/users/');
    return response.data;
  }

  async createUser(user: Partial<User> & { password: string; confirm_password: string }): Promise<User> {
    const response: AxiosResponse<User> = await this.api.post('/users/', user);
    return response.data;
  }

  async updateUser(id: number, user: Partial<User>): Promise<User> {
    const response: AxiosResponse<User> = await this.api.put(`/users/${id}/`, user);
    return response.data;
  }

  async deleteUser(id: number): Promise<void> {
    await this.api.delete(`/users/${id}/`);
  }

  async activateUser(id: number): Promise<void> {
    await this.api.post(`/users/${id}/activate/`);
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    const storeId = localStorage.getItem('store_id');
    const cacheKey = `categories:list:${storeId || 'all'}`;
    const cached = this.getFromCache<Category[]>(cacheKey);
    if (cached) return cached;
    const response: AxiosResponse<any> = await this.api.get('/inventory/categories/');
    const data = this.normalizeListResponse<Category>(response.data);
    this.setCache(cacheKey, data);
    return data;
  }

  async createCategory(category: Partial<Category>): Promise<Category> {
    const response: AxiosResponse<Category> = await this.api.post('/inventory/categories/', category);
    // Clear cache when creating new items
    this.clearCacheByPattern('categories:');
    return response.data;
  }

  async updateCategory(id: number, category: Partial<Category>): Promise<Category> {
    const response: AxiosResponse<Category> = await this.api.put(`/inventory/categories/${id}/`, category);
    return response.data;
  }

  async deleteCategory(id: number): Promise<void> {
    await this.api.delete(`/inventory/categories/${id}/`);
  }

  // Brands
  async getBrands(): Promise<Brand[]> {
    const storeId = localStorage.getItem('store_id');
    const cacheKey = `brands:list:${storeId || 'all'}`;
    const cached = this.getFromCache<Brand[]>(cacheKey);
    if (cached) return cached;
    const response: AxiosResponse<any> = await this.api.get('/inventory/brands/');
    const data = this.normalizeListResponse<Brand>(response.data);
    this.setCache(cacheKey, data);
    return data;
  }

  async createBrand(brand: Partial<Brand>): Promise<Brand> {
    const response: AxiosResponse<Brand> = await this.api.post('/inventory/brands/', brand);
    // Clear cache when creating new items
    this.clearCacheByPattern('brands:');
    return response.data;
  }

  async updateBrand(id: number, brand: Partial<Brand>): Promise<Brand> {
    const response: AxiosResponse<Brand> = await this.api.put(`/inventory/brands/${id}/`, brand);
    return response.data;
  }

  async deleteBrand(id: number): Promise<void> {
    await this.api.delete(`/inventory/brands/${id}/`);
  }

  // Units
  async getUnits(): Promise<Unit[]> {
    const cacheKey = 'units:list';
    const cached = this.getFromCache<Unit[]>(cacheKey);
    if (cached) return cached;
    const response: AxiosResponse<any> = await this.api.get('/inventory/units/');
    const data = this.normalizeListResponse<Unit>(response.data);
    this.setCache(cacheKey, data);
    return data;
  }

  async getUnitsByType(unitType: string): Promise<Unit[]> {
    const cacheKey = `units:byType:${unitType}`;
    const cached = this.getFromCache<Unit[]>(cacheKey);
    if (cached) return cached;
    const response: AxiosResponse<any> = await this.api.get(`/inventory/units/by_type/?type=${unitType}`);
    const data = this.normalizeListResponse<Unit>(response.data);
    this.setCache(cacheKey, data);
    return data;
  }

  async createUnit(unit: Partial<Unit>): Promise<Unit> {
    const response: AxiosResponse<Unit> = await this.api.post('/inventory/units/', unit);
    return response.data;
  }

  async updateUnit(id: number, unit: Partial<Unit>): Promise<Unit> {
    const response: AxiosResponse<Unit> = await this.api.put(`/inventory/units/${id}/`, unit);
    return response.data;
  }

  async deleteUnit(id: number): Promise<void> {
    await this.api.delete(`/inventory/units/${id}/`);
  }

  // Products
  async getProducts(): Promise<Product[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/products/');
    return this.normalizeListResponse<Product>(response.data);
  }

  async getLowStockProducts(): Promise<Product[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/products/low_stock/');
    return this.normalizeListResponse<Product>(response.data);
  }

  async getOutOfStockProducts(): Promise<Product[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/products/out_of_stock/');
    return this.normalizeListResponse<Product>(response.data);
  }

  async searchProducts(searchParams: ProductSearchParams): Promise<Product[]> {
    const response: AxiosResponse<Product[]> = await this.api.post('/inventory/products/search/', searchParams);
    return response.data;
  }

  async getProductByBarcode(barcode: string): Promise<Product> {
    const response: AxiosResponse<Product> = await this.api.get(`/inventory/products/by_barcode/?barcode=${barcode}`);
    return response.data;
  }

  async generateProductBarcode(id: number): Promise<{ old_barcode: string; new_barcode: string; barcode_image: string }> {
    const response: AxiosResponse<{ old_barcode: string; new_barcode: string; barcode_image: string }> = 
      await this.api.post(`/inventory/products/${id}/generate_barcode/`);
    return response.data;
  }

  async createProduct(product: Partial<Product>): Promise<Product> {
    const response: AxiosResponse<Product> = await this.api.post('/inventory/products/', product);
    return response.data;
  }

  async updateProduct(id: number, product: Partial<Product>): Promise<Product> {
    const response: AxiosResponse<Product> = await this.api.put(`/inventory/products/${id}/`, product);
    return response.data;
  }

  async deleteProduct(id: number): Promise<void> {
    await this.api.delete(`/inventory/products/${id}/`);
  }

  // Stock Movements
  async getStockMovements(): Promise<StockMovement[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/stock-movements/');
    return this.normalizeListResponse<StockMovement>(response.data);
  }

  async getTodayStockMovements(): Promise<StockMovement[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/stock-movements/today/');
    return this.normalizeListResponse<StockMovement>(response.data);
  }

  async getThisMonthStockMovements(): Promise<StockMovement[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/stock-movements/this_month/');
    return this.normalizeListResponse<StockMovement>(response.data);
  }

  async getStockMovementsByProduct(productId: number): Promise<StockMovement[]> {
    const response: AxiosResponse<StockMovement[]> = await this.api.get(`/inventory/stock-movements/by_product/?product_id=${productId}`);
    return response.data;
  }

  async createStockMovement(movement: Partial<StockMovement>): Promise<StockMovement> {
    const response: AxiosResponse<StockMovement> = await this.api.post('/inventory/stock-movements/', movement);
    return response.data;
  }

  async createBulkStockMovements(movements: Partial<StockMovement>[], referenceNumber?: string, notes?: string): Promise<StockMovement[]> {
    const response: AxiosResponse<StockMovement[]> = await this.api.post('/inventory/stock-movements/bulk_movement/', {
      movements,
      reference_number: referenceNumber,
      notes
    });
    return response.data;
  }

  // Transactions (Legacy)
  async getTransactions(): Promise<Transaction[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/transactions/');
    return this.normalizeListResponse<Transaction>(response.data);
  }

  async getTodayTransactions(): Promise<Transaction[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/transactions/today/');
    return this.normalizeListResponse<Transaction>(response.data);
  }

  async getThisMonthTransactions(): Promise<Transaction[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/transactions/this_month/');
    return this.normalizeListResponse<Transaction>(response.data);
  }

  async createTransaction(transaction: Partial<Transaction>): Promise<Transaction> {
    const response: AxiosResponse<Transaction> = await this.api.post('/inventory/transactions/', transaction);
    return response.data;
  }

  // Customers
  async getCustomers(): Promise<any[]> {
    const resp = await this.api.get('/inventory/customers/');
    return this.normalizeListResponse<any>(resp.data);
  }
  async createCustomer(customer: Partial<any>): Promise<any> {
    const resp = await this.api.post('/inventory/customers/', customer);
    return resp.data;
  }
  async updateCustomer(id: number, customer: Partial<any>): Promise<any> {
    const resp = await this.api.put(`/inventory/customers/${id}/`, customer);
    return resp.data;
  }
  async deleteCustomer(id: number): Promise<void> {
    await this.api.delete(`/inventory/customers/${id}/`);
  }

  // Suppliers
  async getSuppliers(): Promise<Supplier[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/suppliers/');
    return this.normalizeListResponse<Supplier>(response.data);
  }

  async createSupplier(supplier: Partial<Supplier>): Promise<Supplier> {
    const response: AxiosResponse<Supplier> = await this.api.post('/inventory/suppliers/', supplier);
    return response.data;
  }

  async updateSupplier(id: number, supplier: Partial<Supplier>): Promise<Supplier> {
    const response: AxiosResponse<Supplier> = await this.api.put(`/inventory/suppliers/${id}/`, supplier);
    return response.data;
  }

  async deleteSupplier(id: number): Promise<void> {
    await this.api.delete(`/inventory/suppliers/${id}/`);
  }

  // Sales Orders
  async getSalesOrders(): Promise<any[]> {
    const resp = await this.api.get('/inventory/sales-orders/');
    return this.normalizeListResponse<any>(resp.data);
  }
  async createSalesOrder(payload: { customer: number; notes?: string; items: Array<{ product: number; quantity: number; unit_price: number }> }): Promise<any> {
    const resp = await this.api.post('/inventory/sales-orders/', payload);
    return resp.data;
  }
  async getSalesReturns(): Promise<any[]> {
    const resp = await this.api.get('/inventory/sales-returns/');
    return this.normalizeListResponse<any>(resp.data);
  }
  async createSalesReturn(payload: { sales_order: number; notes?: string; items: Array<{ product: number; quantity: number; unit_price: number }> }): Promise<any> {
    const resp = await this.api.post('/inventory/sales-returns/', payload);
    return resp.data;
  }

  // Purchase Orders
  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    const response: AxiosResponse<any> = await this.api.get('/inventory/purchase-orders/');
    return this.normalizeListResponse<PurchaseOrder>(response.data);
  }

  async createPurchaseOrder(purchaseOrder: Partial<PurchaseOrder>): Promise<PurchaseOrder> {
    const response: AxiosResponse<PurchaseOrder> = await this.api.post('/inventory/purchase-orders/', purchaseOrder);
    return response.data;
  }

  async updatePurchaseOrder(id: number, purchaseOrder: Partial<PurchaseOrder>): Promise<PurchaseOrder> {
    const response: AxiosResponse<PurchaseOrder> = await this.api.put(`/inventory/purchase-orders/${id}/`, purchaseOrder);
    return response.data;
  }

  async deletePurchaseOrder(id: number): Promise<void> {
    await this.api.delete(`/inventory/purchase-orders/${id}/`);
  }

  async approvePurchaseOrder(id: number): Promise<void> {
    await this.api.post(`/inventory/purchase-orders/${id}/approve/`);
  }

  async receivePurchaseOrder(id: number): Promise<void> {
    await this.api.post(`/inventory/purchase-orders/${id}/receive/`);
  }

  // Low Stock Alerts
  async getLowStockAlerts(): Promise<LowStockAlert[]> {
    const response: AxiosResponse<LowStockAlert[]> = await this.api.get('/inventory/low-stock-alerts/');
    return response.data;
  }

  // Barcode Scanning
  async scanBarcode(barcode: string, action: 'lookup' | 'stock_in' | 'stock_out' | 'adjustment'): Promise<BarcodeScanResult> {
    const response: AxiosResponse<BarcodeScanResult> = await this.api.post('/inventory/barcode-scan/', {
      barcode,
      action
    });
    return response.data;
  }

  // Reports
  async getReportStockValuation(): Promise<{ rows: any[]; totals: any } > {
    const resp = await this.api.get('/reports/stock-valuation/');
    return resp.data;
  }

  async getReportMovementsSummary(params: { start_date?: string; end_date?: string; interval?: 'day' | 'month' }): Promise<any[]> {
    const q = new URLSearchParams();
    if (params.start_date) q.set('start_date', params.start_date);
    if (params.end_date) q.set('end_date', params.end_date);
    if (params.interval) q.set('interval', params.interval);
    const resp = await this.api.get(`/reports/movements-summary/?${q.toString()}`);
    return resp.data.rows || resp.data;
  }

  async getReportTopProducts(params: { start_date?: string; end_date?: string; direction?: 'in' | 'out'; limit?: number; category?: number }): Promise<any[]> {
    const q = new URLSearchParams();
    if (params.start_date) q.set('start_date', params.start_date);
    if (params.end_date) q.set('end_date', params.end_date);
    if (params.direction) q.set('direction', params.direction);
    if (params.limit != null) q.set('limit', String(params.limit));
    if (params.category != null) q.set('category', String(params.category));
    const resp = await this.api.get(`/reports/top-products/?${q.toString()}`);
    return resp.data.rows || resp.data;
  }

  async getReportSupplierSpend(params: { start_date?: string; end_date?: string }): Promise<{ rows: any[]; totals: any }> {
    const q = new URLSearchParams();
    if (params.start_date) q.set('start_date', params.start_date);
    if (params.end_date) q.set('end_date', params.end_date);
    const resp = await this.api.get(`/reports/supplier-spend/?${q.toString()}`);
    return resp.data;
  }

  // Dashboard and Stats
  async getInventoryStats(): Promise<InventoryStats> {
    const response: AxiosResponse<InventoryStats> = await this.api.get('/inventory/stats/');
    return response.data;
  }

  async getDashboardData(): Promise<DashboardData> {
    const response: AxiosResponse<DashboardData> = await this.api.get('/inventory/dashboard/');
    return response.data;
  }

  // Super Admin
  async getSystemStats(): Promise<any> {
    const response: AxiosResponse<any> = await this.api.get('/super-admin/system_stats/');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
