import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, LogOut, ChevronDown, Zap, LayoutDashboard, ShoppingCart, Package, BarChart2 } from 'lucide-react';
import { usePOS } from '@/context/POSContext';
import { Screen } from '@/types/pos';

export default function Navbar() {
  const { activeBusiness, businesses, setActiveBusiness, logout, currentScreen, setCurrentScreen, user } = usePOS();
  const [showBusinessMenu, setShowBusinessMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navItems: { id: Screen; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'pos', label: 'Kasir', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'products', label: 'Produk', icon: <Package className="w-4 h-4" /> },
    { id: 'reports', label: 'Laporan', icon: <BarChart2 className="w-4 h-4" /> },
  ];

  return (
    <header
      className="sticky top-0 z-50 h-16 flex items-center px-6 gap-4"
      style={{
        backgroundColor: 'rgba(15, 17, 23, 0.9)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #2A2D3E',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mr-4">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5A623' }}>
          <Zap className="w-4 h-4" style={{ color: '#0F1117' }} />
        </div>
        <span className="font-bold text-base hidden sm:block" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
          KasirKu
        </span>
      </div>

      {/* Nav Items */}
      <nav className="flex items-center gap-1 flex-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentScreen(item.id)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 hidden md:flex"
            style={{
              color: currentScreen === item.id ? '#F5A623' : '#6B7280',
              backgroundColor: currentScreen === item.id ? 'rgba(245,166,35,0.1)' : 'transparent',
            }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Business Switcher */}
        {activeBusiness && (
          <div className="relative">
            <button
              onClick={() => setShowBusinessMenu(!showBusinessMenu)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all duration-150"
              style={{
                backgroundColor: '#1A1D27',
                border: '1px solid #2A2D3E',
                color: '#E8EAF0',
              }}
            >
              <span className="text-base">{activeBusiness.icon}</span>
              <span className="font-medium hidden sm:block max-w-[120px] truncate">{activeBusiness.name}</span>
              <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#6B7280' }} />
            </button>

            <AnimatePresence>
              {showBusinessMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-56 rounded-xl overflow-hidden z-50"
                  style={{
                    backgroundColor: '#1A1D27',
                    border: '1px solid #2A2D3E',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                  }}
                >
                  <div className="p-2">
                    {businesses.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => { setActiveBusiness(b); setShowBusinessMenu(false); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
                        style={{
                          backgroundColor: activeBusiness.id === b.id ? 'rgba(245,166,35,0.1)' : 'transparent',
                          color: activeBusiness.id === b.id ? '#F5A623' : '#E8EAF0',
                        }}
                      >
                        <span>{b.icon}</span>
                        <span className="font-medium truncate">{b.name}</span>
                        {activeBusiness.id === b.id && (
                          <div className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Bell */}
        <button
          className="w-9 h-9 rounded-xl flex items-center justify-center relative transition-colors"
          style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E', color: '#6B7280' }}
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#F5A623' }} />
        </button>

        {/* User Avatar */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm transition-all"
            style={{ backgroundColor: '#F5A623', color: '#0F1117' }}
          >
            {user?.avatar || 'A'}
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-48 rounded-xl overflow-hidden z-50"
                style={{
                  backgroundColor: '#1A1D27',
                  border: '1px solid #2A2D3E',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                }}
              >
                <div className="px-4 py-3 border-b" style={{ borderColor: '#2A2D3E' }}>
                  <p className="text-sm font-medium" style={{ color: '#E8EAF0' }}>{user?.name}</p>
                  <p className="text-xs truncate" style={{ color: '#6B7280' }}>{user?.email}</p>
                </div>
                <div className="p-2">
                  <button
                    onClick={() => { logout(); setShowUserMenu(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-red-500/10"
                    style={{ color: '#EF4444' }}
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Click outside overlay */}
      {(showBusinessMenu || showUserMenu) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => { setShowBusinessMenu(false); setShowUserMenu(false); }}
        />
      )}
    </header>
  );
}
