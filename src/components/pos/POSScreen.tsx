import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Minus, Trash2, ChevronDown, Tag, ShoppingCart } from 'lucide-react';
import { usePOS } from '@/context/POSContext';
import { formatCurrency } from '@/lib/utils';
import { PaymentMethod } from '@/types/pos';
import Navbar from './Navbar';
import PaymentModal from './PaymentModal';

export default function POSScreen() {
  const {
    activeBusiness, products, categories, cart,
    addToCart, removeFromCart, updateCartQuantity, clearCart, addTransaction, user
  } = usePOS();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [taxEnabled, setTaxEnabled] = useState(false);
  const [discount, setDiscount] = useState('');
  const [discountType, setDiscountType] = useState<'flat' | 'percent'>('flat');
  const [showPayment, setShowPayment] = useState(false);

  const bizProducts = products.filter(p => p.businessId === activeBusiness?.id && p.status === 'active');
  const bizCategories = categories.filter(c => c.businessId === activeBusiness?.id);

  const filtered = useMemo(() => {
    return bizProducts.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = activeCategory === 'Semua' || p.category === activeCategory;
      return matchSearch && matchCat;
    });
  }, [bizProducts, searchQuery, activeCategory]);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const taxAmount = taxEnabled ? Math.round(subtotal * 0.1) : 0;
  const discountNum = Number(discount) || 0;
  const discountAmount = discountType === 'percent' ? Math.round(subtotal * discountNum / 100) : discountNum;
  const total = Math.max(0, subtotal + taxAmount - discountAmount);

  const handlePaymentConfirm = (method: PaymentMethod, cashAmount: number) => {
    addTransaction({
      items: [...cart],
      subtotal,
      tax: taxAmount,
      discount: discountAmount,
      total,
      paymentMethod: method,
      cashier: user?.name || 'Admin',
      timestamp: new Date(),
      businessId: activeBusiness?.id || '',
    });
    clearCart();
    setDiscount('');
    setShowPayment(false);
  };

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: '#0F1117' }}>
      <Navbar />

      <div className="flex flex-1 overflow-hidden">
        {/* ─── Left: Product Panel ─── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Search + Category */}
          <div className="px-6 py-4 space-y-3" style={{ borderBottom: '1px solid #2A2D3E' }}>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6B7280' }} />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cari produk..."
                className="w-full py-2.5 pl-10 pr-4 rounded-xl outline-none text-sm"
                style={{
                  backgroundColor: '#1A1D27',
                  border: '1px solid #2A2D3E',
                  color: '#E8EAF0',
                }}
              />
            </div>

            {/* Category pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {bizCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.name)}
                  className="flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-150"
                  style={{
                    backgroundColor: activeCategory === cat.name ? '#F5A623' : '#1A1D27',
                    color: activeCategory === cat.name ? '#0F1117' : '#6B7280',
                    border: `1px solid ${activeCategory === cat.name ? '#F5A623' : '#2A2D3E'}`,
                  }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full" style={{ color: '#6B7280' }}>
                <Search className="w-12 h-12 mb-3 opacity-30" />
                <p className="text-sm">Produk tidak ditemukan</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.map((product) => {
                  const inCart = cart.find(c => c.product.id === product.id);
                  return (
                    <motion.button
                      key={product.id}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => addToCart(product)}
                      className="relative rounded-2xl overflow-hidden text-left transition-all duration-150"
                      style={{
                        backgroundColor: '#1A1D27',
                        border: `1px solid ${inCart ? '#F5A623' : '#2A2D3E'}`,
                        boxShadow: inCart ? '0 0 12px rgba(245,166,35,0.15)' : 'none',
                      }}
                    >
                      <div className="relative aspect-square overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                        {inCart && (
                          <div className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                            style={{ backgroundColor: '#F5A623', color: '#0F1117' }}>
                            {inCart.quantity}
                          </div>
                        )}
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-medium leading-tight mb-1 line-clamp-2" style={{ color: '#E8EAF0' }}>
                          {product.name}
                        </p>
                        <p className="text-sm font-bold" style={{ fontFamily: 'JetBrains Mono', color: '#F5A623' }}>
                          {formatCurrency(product.price)}
                        </p>
                        <p className="text-xs mt-1" style={{ color: '#6B7280' }}>
                          Stok: {product.stock}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ─── Right: Cart Panel ─── */}
        <div
          className="w-80 xl:w-96 flex flex-col"
          style={{ backgroundColor: '#1A1D27', borderLeft: '1px solid #2A2D3E' }}
        >
          {/* Cart header */}
          <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid #2A2D3E' }}>
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" style={{ color: '#F5A623' }} />
              <h2 className="font-bold text-sm" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
                Pesanan
              </h2>
              {cart.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: '#F5A623', color: '#0F1117' }}>
                  {cart.reduce((sum, i) => sum + i.quantity, 0)}
                </span>
              )}
            </div>
            {cart.length > 0 && (
              <button onClick={clearCart} className="text-xs transition-colors" style={{ color: '#6B7280' }}>
                Hapus semua
              </button>
            )}
          </div>

          {/* Cart items */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 scrollbar-thin">
            <AnimatePresence mode="popLayout">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-12" style={{ color: '#6B7280' }}>
                  <ShoppingCart className="w-10 h-10 mb-3 opacity-30" />
                  <p className="text-sm">Keranjang kosong</p>
                  <p className="text-xs mt-1 opacity-70">Ketuk produk untuk menambahkan</p>
                </div>
              ) : (
                cart.map((item) => (
                  <motion.div
                    key={item.product.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center gap-3 p-3 rounded-xl"
                    style={{ backgroundColor: '#0F1117' }}
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate" style={{ color: '#E8EAF0' }}>
                        {item.product.name}
                      </p>
                      <p className="text-xs mt-0.5" style={{ fontFamily: 'JetBrains Mono', color: '#F5A623' }}>
                        {formatCurrency(item.product.price * item.quantity)}
                      </p>
                      {/* Quantity controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-md flex items-center justify-center transition-colors"
                          style={{ backgroundColor: '#2A2D3E', color: '#E8EAF0' }}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center" style={{ color: '#E8EAF0' }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-md flex items-center justify-center transition-colors"
                          style={{ backgroundColor: '#2A2D3E', color: '#E8EAF0' }}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                      style={{ color: '#6B7280' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#EF4444')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#6B7280')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          {/* Order summary footer */}
          {cart.length > 0 && (
            <div className="px-5 pb-5 space-y-4" style={{ borderTop: '1px solid #2A2D3E', paddingTop: '16px' }}>
              {/* Tax toggle */}
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#6B7280' }}>PPN 10%</span>
                <button
                  onClick={() => setTaxEnabled(!taxEnabled)}
                  className="w-10 h-5 rounded-full transition-colors relative"
                  style={{ backgroundColor: taxEnabled ? '#00C9A7' : '#2A2D3E' }}
                >
                  <span
                    className="absolute top-0.5 w-4 h-4 rounded-full transition-transform"
                    style={{
                      backgroundColor: '#E8EAF0',
                      transform: taxEnabled ? 'translateX(22px)' : 'translateX(2px)',
                    }}
                  />
                </button>
              </div>

              {/* Discount */}
              <div className="flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#6B7280' }} />
                <div className="flex flex-1 gap-2">
                  <input
                    type="number"
                    value={discount}
                    onChange={e => setDiscount(e.target.value)}
                    placeholder="Diskon"
                    className="flex-1 py-1.5 px-3 rounded-lg text-xs outline-none"
                    style={{ backgroundColor: '#0F1117', border: '1px solid #2A2D3E', color: '#E8EAF0' }}
                  />
                  <select
                    value={discountType}
                    onChange={e => setDiscountType(e.target.value as 'flat' | 'percent')}
                    className="py-1.5 px-2 rounded-lg text-xs outline-none"
                    style={{ backgroundColor: '#0F1117', border: '1px solid #2A2D3E', color: '#6B7280' }}
                  >
                    <option value="flat">Rp</option>
                    <option value="percent">%</option>
                  </select>
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span style={{ color: '#6B7280' }}>Subtotal</span>
                  <span style={{ fontFamily: 'JetBrains Mono', color: '#E8EAF0' }}>{formatCurrency(subtotal)}</span>
                </div>
                {taxEnabled && (
                  <div className="flex justify-between text-xs">
                    <span style={{ color: '#6B7280' }}>PPN</span>
                    <span style={{ fontFamily: 'JetBrains Mono', color: '#E8EAF0' }}>{formatCurrency(taxAmount)}</span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="flex justify-between text-xs">
                    <span style={{ color: '#6B7280' }}>Diskon</span>
                    <span style={{ fontFamily: 'JetBrains Mono', color: '#EF4444' }}>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold pt-2 border-t" style={{ borderColor: '#2A2D3E' }}>
                  <span style={{ color: '#E8EAF0' }}>Total</span>
                  <span style={{ fontFamily: 'JetBrains Mono', color: '#F5A623', fontSize: '18px' }}>{formatCurrency(total)}</span>
                </div>
              </div>

              {/* Pay button */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowPayment(true)}
                className="w-full py-4 rounded-xl font-bold text-base"
                style={{
                  backgroundColor: '#F5A623',
                  color: '#0F1117',
                  boxShadow: '0 4px 20px rgba(245,166,35,0.35)',
                }}
              >
                Bayar — {formatCurrency(total)}
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      <AnimatePresence>
        {showPayment && (
          <PaymentModal
            items={cart}
            subtotal={subtotal}
            tax={taxAmount}
            discount={discountAmount}
            total={total}
            onConfirm={handlePaymentConfirm}
            onClose={() => setShowPayment(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
