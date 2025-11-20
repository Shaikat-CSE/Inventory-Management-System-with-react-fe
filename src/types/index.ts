export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: 'super_admin' | 'admin' | 'manager' | 'staff';
  role_display: string;
  tenant?: number;
  tenant_name?: string;
  phone?: string;
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface Tenant {
  id: number;
  name: string;
  domain?: string;
  address?: string;
  phone?: string;
  email?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  product_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Brand {
  id: number;
  name: string;
  description?: string;
  logo?: string;
  website?: string;
  is_active: boolean;
  product_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Unit {
  id: number;
  name: string;
  symbol: string;
  unit_type: 'weight' | 'volume' | 'length' | 'area' | 'count' | 'time';
  conversion_factor: number;
  base_unit?: number;
  is_active: boolean;
  product_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  category: number;
  category_name: string;
  brand?: number;
  brand_name?: string;
  unit?: number;
  unit_name?: string;
  unit_symbol?: string;
  name: string;
  sku: string;
  barcode?: string;
  barcode_image?: string;
  description?: string;
  price: number;
  cost_price: number;
  quantity: number;
  reorder_level: number;
  max_stock_level: number;
  weight?: number;
  dimensions?: string;
  color?: string;
  size?: string;
  is_active: boolean;
  is_taxable: boolean;
  tax_rate: number;
  is_low_stock: boolean;
  is_out_of_stock: boolean;
  stock_value: number;
  margin: number;
  created_by?: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface StockMovement {
  id: number;
  product: number;
  product_name: string;
  product_sku: string;
  movement_type: 'in' | 'out' | 'adjustment' | 'return' | 'transfer' | 'damage' | 'expired';
  quantity: number;
  unit_price: number;
  total_amount: number;
  reference_number?: string;
  reference_type?: string;
  reference_id?: number;
  from_location?: string;
  to_location?: string;
  notes?: string;
  batch_number?: string;
  expiry_date?: string;
  created_by?: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: number;
  product: number;
  product_name: string;
  transaction_type: 'in' | 'out' | 'adjustment' | 'return';
  quantity: number;
  unit_price: number;
  total_amount: number;
  reference_number?: string;
  notes?: string;
  created_by?: number;
  created_by_name?: string;
  created_at: string;
}

export interface Supplier {
  id: number;
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PurchaseOrder {
  id: number;
  supplier: number;
  supplier_name: string;
  po_number: string;
  status: 'pending' | 'approved' | 'received' | 'cancelled';
  total_amount: number;
  expected_delivery?: string;
  notes?: string;
  created_by?: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
  items: PurchaseOrderItem[];
}

export interface PurchaseOrderItem {
  id: number;
  product: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next?: string;
  previous?: string;
  results: T[];
}

export interface InventoryStats {
  total_products: number;
  low_stock_products: number;
  out_of_stock_products: number;
  total_value: number;
  total_movements_today: number;
  total_movements_this_month: number;
  total_transactions_today: number;
  total_transactions_this_month: number;
}

export interface LowStockAlert {
  product_id: number;
  product_name: string;
  sku: string;
  current_quantity: number;
  reorder_level: number;
  days_since_last_movement: number;
  urgency_level: 'low' | 'medium' | 'high' | 'critical';
}

export interface BarcodeScanResult {
  action: string;
  product?: Product;
  message?: string;
  error?: string;
}

export interface ProductSearchParams {
  query?: string;
  category?: number;
  brand?: number;
  barcode?: string;
  low_stock_only?: boolean;
  out_of_stock_only?: boolean;
  is_active?: boolean;
}

export interface DashboardData {
  recent_transactions: Transaction[];
  low_stock_products: Product[];
  category_stats: { name: string; product_count: number }[];
  monthly_trend: { month: string; count: number }[];
}
