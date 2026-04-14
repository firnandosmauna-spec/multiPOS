import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, Calendar, TrendingUp, ShoppingBag, Award } from 'lucide-react';
import { usePOS } from '@/context/POSContext';
import { formatCurrency } from '@/lib/utils';
import { CHART_DATA } from '@/data/mockData';
import Navbar from './Navbar';

type Range = 'today' | 'week' | 'month' | 'custom';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl px-4 py-3" style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
        <p className="text-xs mb-2" style={{ color: '#6B7280' }}>{label}</p>
        <p className="text-sm font-bold" style={{ fontFamily: 'JetBrains Mono', color: '#F5A623' }}>
          {formatCurrency(payload[0].value)}
        </p>
        {payload[1] && (
          <p className="text-xs mt-1" style={{ color: '#00C9A7' }}>{payload[1].value} transaksi</p>
        )}
      </div>
    );
  }
  return null;
};

export default function ReportsScreen() {
  const { activeBusiness, transactions, products } = usePOS();
  const [range, setRange] = useState<Range>('week');

  const bizTx = transactions.filter(t => t.businessId === activeBusiness?.id);
  const totalRevenue = bizTx.reduce((s, t) => s + t.total, 0);
  const avgTransaction = bizTx.length > 0 ? totalRevenue / bizTx.length : 0;

  // Top products
  const productSales = bizTx
    .flatMap(t => t.items)
    .reduce<Record<string, { name: string; qty: number; revenue: number }>>((acc, item) => {
      const key = item.product.id;
      if (!acc[key]) acc[key] = { name: item.product.name, qty: 0, revenue: 0 };
      acc[key].qty += item.quantity;
      acc[key].revenue += item.product.price * item.quantity;
      return acc;
    }, {});
  const topProducts = Object.values(productSales).sort((a, b) => b.qty - a.qty);

  const ranges: { id: Range; label: string }[] = [
    { id: 'today', label: 'Hari Ini' },
    { id: 'week', label: 'Minggu Ini' },
    { id: 'month', label: 'Bulan Ini' },
    { id: 'custom', label: 'Kustom' },
  ];

  const handleExport = () => {
    const rows = [
      ['Hari', 'Pendapatan', 'Transaksi'],
      ...CHART_DATA.map(d => [d.day, d.revenue, d.transactions]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-${activeBusiness?.name}-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0F1117' }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>Laporan Penjualan</h1>
            <p className="text-sm mt-1" style={{ color: '#6B7280' }}>{activeBusiness?.name}</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Range Picker */}
            <div className="flex items-center gap-1 p-1 rounded-xl" style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E' }}>
              {ranges.map(r => (
                <button
                  key={r.id}
                  onClick={() => setRange(r.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
                  style={{
                    backgroundColor: range === r.id ? '#F5A623' : 'transparent',
                    color: range === r.id ? '#0F1117' : '#6B7280',
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
              style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E', color: '#E8EAF0' }}
            >
              <Download className="w-4 h-4" style={{ color: '#F5A623' }} />
              Export CSV
            </motion.button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            {
              label: 'Total Pendapatan',
              value: formatCurrency(totalRevenue),
              icon: <TrendingUp className="w-5 h-5" />,
              color: '#F5A623',
            },
            {
              label: 'Total Transaksi',
              value: String(bizTx.length),
              icon: <ShoppingBag className="w-5 h-5" />,
              color: '#00C9A7',
            },
            {
              label: 'Rata-rata Transaksi',
              value: formatCurrency(avgTransaction),
              icon: <Award className="w-5 h-5" />,
              color: '#8B5CF6',
            },
          ].map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="rounded-2xl p-5"
              style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E' }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${card.color}18`, color: card.color }}>
                  {card.icon}
                </div>
                <span className="text-xs" style={{ color: '#6B7280' }}>{card.label}</span>
              </div>
              <p className="text-xl font-bold" style={{ fontFamily: 'JetBrains Mono', color: '#E8EAF0' }}>
                {card.value}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 rounded-2xl p-6"
            style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E' }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
                Grafik Pendapatan
              </h2>
              <div className="flex items-center gap-4 text-xs" style={{ color: '#6B7280' }}>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: '#F5A623' }} />
                  Pendapatan
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={CHART_DATA} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3E" vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6B7280', fontSize: 12, fontFamily: 'Plus Jakarta Sans' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6B7280', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickFormatter={v => `${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(42,45,62,0.5)' }} />
                <Bar dataKey="revenue" fill="#F5A623" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Top Products */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="rounded-2xl p-6"
            style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E' }}
          >
            <h2 className="font-bold mb-5" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
              Produk Terlaris
            </h2>
            <div className="space-y-4">
              {topProducts.slice(0, 6).map((p, i) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{
                      backgroundColor: i === 0 ? 'rgba(245,166,35,0.2)' : '#0F1117',
                      color: i === 0 ? '#F5A623' : '#6B7280',
                    }}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate" style={{ color: '#E8EAF0' }}>{p.name}</p>
                    <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ backgroundColor: '#2A2D3E' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(p.qty / (topProducts[0]?.qty || 1)) * 100}%`,
                          backgroundColor: i === 0 ? '#F5A623' : '#00C9A7',
                        }}
                      />
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-bold" style={{ fontFamily: 'JetBrains Mono', color: '#E8EAF0' }}>{p.qty}x</p>
                    <p className="text-xs" style={{ color: '#6B7280' }}>{formatCurrency(p.revenue)}</p>
                  </div>
                </div>
              ))}

              {topProducts.length === 0 && (
                <p className="text-sm text-center py-4" style={{ color: '#6B7280' }}>Belum ada data</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
