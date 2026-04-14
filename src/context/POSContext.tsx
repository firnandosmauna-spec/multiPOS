import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Business, CartItem, Product, Transaction, User, Screen, Category } from '@/types/pos';
import { MOCK_BUSINESSES, MOCK_PRODUCTS, MOCK_TRANSACTIONS, MOCK_CATEGORIES } from '@/data/mockData';

interface POSContextType {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;

  // Business
  businesses: Business[];
  activeBusiness: Business | null;
  setActiveBusiness: (business: Business) => void;

  // Navigation
  currentScreen: Screen;
  setCurrentScreen: (screen: Screen) => void;

  // Products & Categories
  products: Product[];
  categories: Category[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCategory: (name: string, businessId: string) => void;
  deleteCategory: (id: string) => void;
  updateCategory: (id: string, name: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;

  // Transactions
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
}

const POSContext = createContext<POSContextType | undefined>(undefined);

export function POSProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [businesses] = useState<Business[]>(MOCK_BUSINESSES);
  const [activeBusiness, setActiveBusinessState] = useState<Business | null>(null);
  const [currentScreen, setCurrentScreen] = useState<Screen>('auth');
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);

  const login = async (email: string, password: string): Promise<boolean> => {
    if (email && password.length >= 6) {
      setUser({
        id: 'u1',
        name: 'Admin',
        email,
        avatar: email.charAt(0).toUpperCase(),
      });
      setIsAuthenticated(true);
      setCurrentScreen('business-select');
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setActiveBusinessState(null);
    setCart([]);
    setCurrentScreen('auth');
  };

  const setActiveBusiness = (business: Business) => {
    setActiveBusinessState(business);
    setCart([]);
    setCurrentScreen('dashboard');
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct: Product = { ...product, id: `p${Date.now()}` };
    setProducts((prev) => [...prev, newProduct]);
  };

  const updateProduct = (id: string, updated: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updated } : p)));
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const addCategory = (name: string, businessId: string) => {
    const newCat: Category = { id: `c${Date.now()}`, name, businessId };
    setCategories((prev) => [...prev, newCat]);
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const updateCategory = (id: string, name: string) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, name } : c)));
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = { ...transaction, id: `tx${Date.now()}` };
    setTransactions((prev) => [newTx, ...prev]);
  };

  return (
    <POSContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        businesses,
        activeBusiness,
        setActiveBusiness,
        currentScreen,
        setCurrentScreen,
        products,
        categories,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        deleteCategory,
        updateCategory,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        transactions,
        addTransaction,
      }}
    >
      {children}
    </POSContext.Provider>
  );
}

export function usePOS() {
  const context = useContext(POSContext);
  if (!context) throw new Error('usePOS must be used within POSProvider');
  return context;
}
