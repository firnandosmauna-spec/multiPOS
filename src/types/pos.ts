export interface Business {
  id: string;
  name: string;
  type: string;
  icon: string;
  address: string;
  color: string;
}

export interface Category {
  id: string;
  name: string;
  businessId: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image: string;
  businessId: string;
  status: 'active' | 'inactive';
  description?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'qris' | 'transfer';
  cashier: string;
  timestamp: Date;
  businessId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export type Screen = 'auth' | 'business-select' | 'dashboard' | 'pos' | 'products' | 'reports';
export type PaymentMethod = 'cash' | 'qris' | 'transfer';
