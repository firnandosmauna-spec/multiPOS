import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, ShoppingBag, Award, Store,
  ShoppingCart, Package, BarChart2, ArrowRight,
  Clock, CreditCard, Smartphone, Banknote
} from 'lucide-react';
import { usePOS } from '@/context/POSContext';
import { formatCurrency } from '@/lib/utils';
import Navbar from './Navbar';

function KPICard({
  label, value, icon, color, subtext, delay = 0
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  subtext?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="rounded-2xl p-6 relative overflow-hidden"
      style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E' }}
    >
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5 rounded-full -translate-y-8 translate-x-8"
        style={{ background: `radial-gradient(circle, ${color}, transparent)` }} />
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}18`, color }}>
          {icon}
        </div>
        <TrendingUp className="w-4 h-4" style={{ color: '#00C9A7' }} />
      </div>
      <div className="animate-count-up">
        <p className="text-2xl font-bold mb-0.5" style={{ fontFamily: 'JetBrains Mono, monospace', color: '#E8EAF0' }}>
          {value}
        </p>
        <p className="text-xs font-medium" style={{ color: '#6B7280' }}>{label}</p>
        {subtext && <p className="text-xs mt-1" style={{ color: '#00C9A7' }}>{subtext}</p>}
      </div>
    </motion.div>
  );
}

const paymentIcons: Record<string, React.ReactNode> = {
  cash: <Banknote className="w-3.5 h-3.5" />,
  qris: <Smartphone className="w-3.5 h-3.5" />,
  transfer: <CreditCard className="w-3.5 h-3.5" />,
};

const paymentLabels: Record<string, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
};

export default function DashboardScreen() {
  const { activeBusiness, transactions, setCurrentScreen, businesses } = usePOS();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const bizTransactions = transactions.filter(t => t.businessId === activeBusiness?.id);
  const todayRevenue = bizTransactions.reduce((sum, t) => sum + t.total, 0);
  const bestItem = bizTransactions
    .flatMap(t => t.items)
    .reduce<Record<string, { name: string; qty: number }>>((acc, item) => {
      const key = item.product.id;
      acc[key] = { name: item.product.name, qty: (acc[key]?.qty || 0) + item.quantity };
      return acc;
    }, {});
  const topItem = Object.values(bestItem).sort((a, b) => b.qty - a.qty)[0];

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0F1117' }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl">{activeBusiness?.icon}</span>
            <div>
              <h1 className="text-2xl font-bold" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
                {activeBusiness?.name}
              </h1>
              <p className="text-sm" style={{ color: '#6B7280' }}>
                Hari ini, {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
        </motion.div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <KPICard
            label="Pendapatan Hari Ini"
            value={formatCurrency(todayRevenue)}
            icon={<TrendingUp className="w-5 h-5" />}
            color="#F5A623"
            subtext="+12% dari kemarin"
            delay={0}
          />
          <KPICard
            label="Total Transaksi"
            value={`${bizTransactions.length}`}
            icon={<ShoppingBag className="w-5 h-5" />}
            color="#00C9A7"
            subtext="Hari ini"
            delay={0.05}
          />
          <KPICard
            label="Produk Terlaris"
            value={topItem?.name || '—'}
            icon={<Award className="w-5 h-5" />}
            color="#8B5CF6"
            subtext={topItem ? `${topItem.qty} terjual` : undefined}
            delay={0.1}
          />
          <KPICard
            label="Bisnis Aktif"
            value={`${businesses.length}`}
            icon={<Store className="w-5 h-5" />}
            color="#3B82F6"
            subtext="Total bisnis"
            delay={0.15}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl p-6"
            style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E' }}
          >
            <h2 className="font-bold text-base mb-5" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
              Aksi Cepat
            </h2>
            <div className="space-y-3">
              {[
                {
                  label: 'Transaksi Baru',
                  desc: 'Buka layar kasir',
                  icon: <ShoppingCart className="w-5 h-5" />,
                  color: '#F5A623',
                  screen: 'pos' as const,
                },
                {
                  label: 'Kelola Produk',
                  desc: 'Tambah atau edit produk',
                  icon: <Package className="w-5 h-5" />,
                  color: '#00C9A7',
                  screen: 'products' as const,
                },
                {
                  label: 'Lihat Laporan',
                  desc: 'Analitik penjualan',
                  icon: <BarChart2 className="w-5 h-5" />,
                  color: '#8B5CF6',
                  screen: 'reports' as const,
                },
              ].map((action) => (
                <button
                  key={action.screen}
                  onClick={() => setCurrentScreen(action.screen)}
                  className="group w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-150"
                  style={{ backgroundColor: '#0F1117', border: '1px solid #2A2D3E' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = `${action.color}40`)}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = '#2A2D3E')}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-150 group-hover:scale-105"
                    style={{ backgroundColor: `${action.color}18`, color: action.color }}>
                    {action.icon}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold" style={{ color: '#E8EAF0' }}>{action.label}</p>
                    <p className="text-xs" style={{ color: '#6B7280' }}>{action.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" style={{ color: action.color }} />
                </button>
              ))}
            </div>
          </motion.div>

          {/* Recent Transactions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="lg:col-span-2 rounded-2xl p-6"
            style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E' }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-base" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
                Transaksi Terbaru
              </h2>
              <button
                onClick={() => setCurrentScreen('reports')}
                className="text-xs font-medium flex items-center gap-1 transition-colors"
                style={{ color: '#F5A623' }}
              >
                Lihat semua <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3">
              {bizTransactions.slice(0, 5).map((tx, i) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  className="flex items-center gap-4 p-4 rounded-xl"
                  style={{ backgroundColor: '#0F1117' }}
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: 'rgba(245,166,35,0.1)', color: '#F5A623' }}>
                    {paymentIcons[tx.paymentMethod]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: '#E8EAF0' }}>
                      {tx.items.map(i => i.product.name).join(', ')}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Clock className="w-3 h-3 flex-shrink-0" style={{ color: '#6B7280' }} />
                      <p className="text-xs" style={{ color: '#6B7280' }}>
                        {formatTime(tx.timestamp)} · {paymentLabels[tx.paymentMethod]} · {tx.cashier}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-semibold flex-shrink-0" style={{ fontFamily: 'JetBrains Mono, monospace', color: '#00C9A7' }}>
                    {formatCurrency(tx.total)}
                  </p>
                </motion.div>
              ))}

              {bizTransactions.length === 0 && (
                <div className="text-center py-8" style={{ color: '#6B7280' }}>
                  <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">Belum ada transaksi hari ini</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
