import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Banknote, Smartphone, CreditCard, Check, Printer, Share2 } from 'lucide-react';
import { CartItem, PaymentMethod } from '@/types/pos';
import { formatCurrency } from '@/lib/utils';

interface PaymentModalProps {
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  onConfirm: (method: PaymentMethod, cashAmount: number) => void;
  onClose: () => void;
}

export default function PaymentModal({
  items, subtotal, tax, discount, total, onConfirm, onClose
}: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [cashAmount, setCashAmount] = useState('');
  const [step, setStep] = useState<'select' | 'confirm' | 'success'>('select');

  const cashNum = Number(cashAmount.replace(/\D/g, ''));
  const change = cashNum - total;

  const handleConfirm = () => {
    if (method === 'cash' && cashNum < total) return;
    setStep('success');
    setTimeout(() => {
      onConfirm(method, cashNum);
    }, 1800);
  };

  const formatInput = (value: string) => {
    const num = value.replace(/\D/g, '');
    return Number(num).toLocaleString('id-ID');
  };

  const methods: { id: PaymentMethod; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'cash', label: 'Tunai', icon: <Banknote className="w-5 h-5" />, desc: 'Pembayaran langsung' },
    { id: 'qris', label: 'QRIS', icon: <Smartphone className="w-5 h-5" />, desc: 'Scan QR Code' },
    { id: 'transfer', label: 'Transfer', icon: <CreditCard className="w-5 h-5" />, desc: 'Bank transfer' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ duration: 0.25 }}
        className="relative w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(26, 29, 39, 0.95)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(245,166,35,0.3)',
          boxShadow: '0 0 40px rgba(245,166,35,0.12), 0 25px 50px rgba(0,0,0,0.6)',
        }}
      >
        {/* Success overlay */}
        <AnimatePresence>
          {step === 'success' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center z-10 rounded-2xl"
              style={{ backgroundColor: 'rgba(26,29,39,0.98)' }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
                style={{ backgroundColor: 'rgba(0,201,167,0.15)', border: '2px solid #00C9A7' }}
              >
                <Check className="w-10 h-10" style={{ color: '#00C9A7' }} />
              </motion.div>
              <h3 className="text-xl font-bold mb-1" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
                Pembayaran Berhasil!
              </h3>
              <p className="text-sm" style={{ color: '#6B7280' }}>Transaksi telah dicatat</p>
              <p className="text-2xl font-bold mt-3" style={{ fontFamily: 'JetBrains Mono, monospace', color: '#00C9A7' }}>
                {formatCurrency(total)}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid #2A2D3E' }}>
          <h2 className="font-bold text-lg" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
            Pembayaran
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ backgroundColor: '#2A2D3E', color: '#6B7280' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Order summary */}
          <div className="rounded-xl p-4 space-y-2" style={{ backgroundColor: '#0F1117' }}>
            <div className="max-h-28 overflow-y-auto space-y-1 scrollbar-thin">
              {items.map((item) => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span style={{ color: '#6B7280' }}>{item.product.name} ×{item.quantity}</span>
                  <span style={{ fontFamily: 'JetBrains Mono', color: '#E8EAF0' }}>
                    {formatCurrency(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t pt-2 space-y-1.5" style={{ borderColor: '#2A2D3E' }}>
              <div className="flex justify-between text-sm">
                <span style={{ color: '#6B7280' }}>Subtotal</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: '#E8EAF0' }}>{formatCurrency(subtotal)}</span>
              </div>
              {tax > 0 && (
                <div className="flex justify-between text-sm">
                  <span style={{ color: '#6B7280' }}>PPN 10%</span>
                  <span style={{ fontFamily: 'JetBrains Mono', color: '#E8EAF0' }}>{formatCurrency(tax)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span style={{ color: '#6B7280' }}>Diskon</span>
                  <span style={{ fontFamily: 'JetBrains Mono', color: '#EF4444' }}>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold pt-1 border-t" style={{ borderColor: '#2A2D3E' }}>
                <span style={{ color: '#E8EAF0' }}>Total</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: '#F5A623', fontSize: '16px' }}>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>

          {/* Payment method */}
          <div>
            <p className="text-xs font-medium mb-3" style={{ color: '#6B7280' }}>Metode Pembayaran</p>
            <div className="grid grid-cols-3 gap-2">
              {methods.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all duration-150"
                  style={{
                    backgroundColor: method === m.id ? 'rgba(245,166,35,0.12)' : '#0F1117',
                    border: `1px solid ${method === m.id ? '#F5A623' : '#2A2D3E'}`,
                    color: method === m.id ? '#F5A623' : '#6B7280',
                  }}
                >
                  {m.icon}
                  <span className="text-xs font-medium">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Cash input */}
          {method === 'cash' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-3"
            >
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: '#6B7280' }}>Jumlah Bayar</p>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium" style={{ color: '#6B7280' }}>Rp</span>
                  <input
                    type="text"
                    value={cashAmount}
                    onChange={(e) => setCashAmount(formatInput(e.target.value))}
                    placeholder="0"
                    className="w-full py-3 pl-12 pr-4 rounded-xl outline-none text-right"
                    style={{
                      backgroundColor: '#0F1117',
                      border: '1px solid #2A2D3E',
                      color: '#E8EAF0',
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: '16px',
                    }}
                    autoFocus
                  />
                </div>
              </div>

              {/* Quick amounts */}
              <div className="grid grid-cols-4 gap-2">
                {[total, Math.ceil(total / 10000) * 10000, Math.ceil(total / 50000) * 50000, Math.ceil(total / 100000) * 100000].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setCashAmount(formatInput(String(amt)))}
                    className="py-2 px-1 rounded-lg text-xs font-medium transition-colors"
                    style={{ backgroundColor: '#2A2D3E', color: '#E8EAF0' }}
                  >
                    {formatCurrency(amt)}
                  </button>
                ))}
              </div>

              {cashNum >= total && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-between items-center px-4 py-3 rounded-xl"
                  style={{ backgroundColor: 'rgba(0,201,167,0.1)', border: '1px solid rgba(0,201,167,0.2)' }}
                >
                  <span className="text-sm font-medium" style={{ color: '#00C9A7' }}>Kembalian</span>
                  <span className="font-bold" style={{ fontFamily: 'JetBrains Mono', color: '#00C9A7' }}>
                    {formatCurrency(change)}
                  </span>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* QRIS */}
          {method === 'qris' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center py-4"
            >
              <div className="w-40 h-40 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#0F1117', border: '2px dashed #2A2D3E' }}>
                <div className="grid grid-cols-3 gap-1">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="w-8 h-8 rounded" style={{ backgroundColor: i % 3 === 0 ? '#F5A623' : '#2A2D3E' }} />
                  ))}
                </div>
              </div>
              <p className="text-sm mt-3" style={{ color: '#6B7280' }}>Scan QR untuk membayar</p>
            </motion.div>
          )}

          {/* Transfer */}
          {method === 'transfer' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 rounded-xl space-y-3"
              style={{ backgroundColor: '#0F1117', border: '1px solid #2A2D3E' }}
            >
              {[
                { label: 'Bank', value: 'BCA' },
                { label: 'No. Rekening', value: '1234567890' },
                { label: 'Atas Nama', value: 'KasirKu Business' },
                { label: 'Nominal', value: formatCurrency(total) },
              ].map((row) => (
                <div key={row.label} className="flex justify-between text-sm">
                  <span style={{ color: '#6B7280' }}>{row.label}</span>
                  <span className="font-medium" style={{ color: '#E8EAF0', fontFamily: 'JetBrains Mono' }}>
                    {row.value}
                  </span>
                </div>
              ))}
            </motion.div>
          )}

          {/* CTA */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleConfirm}
            disabled={method === 'cash' && cashNum < total}
            className="w-full py-4 rounded-xl font-bold text-base transition-all duration-200"
            style={{
              backgroundColor: (method === 'cash' && cashNum < total) ? '#2A2D3E' : '#00C9A7',
              color: (method === 'cash' && cashNum < total) ? '#6B7280' : '#0F1117',
              boxShadow: (method === 'cash' && cashNum < total) ? 'none' : '0 4px 20px rgba(0,201,167,0.3)',
            }}
          >
            Konfirmasi Pembayaran
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
