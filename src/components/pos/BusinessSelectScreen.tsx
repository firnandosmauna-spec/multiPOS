import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Zap } from 'lucide-react';
import { usePOS } from '@/context/POSContext';

export default function BusinessSelectScreen() {
  const { businesses, setActiveBusiness, user } = usePOS();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden" style={{ backgroundColor: '#0F1117' }}>
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #F5A623, transparent)' }} />
        <div className="absolute top-1/4 right-0 w-96 h-96 opacity-5 rounded-full" style={{ background: 'radial-gradient(circle, #F5A623, transparent)' }} />
        <div className="absolute bottom-1/4 left-0 w-96 h-96 opacity-5 rounded-full" style={{ background: 'radial-gradient(circle, #00C9A7, transparent)' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-2xl mx-4"
      >
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6" style={{ backgroundColor: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.2)' }}>
            <Zap className="w-3.5 h-3.5" style={{ color: '#F5A623' }} />
            <span className="text-xs font-medium" style={{ color: '#F5A623' }}>
              Halo, {user?.name || 'Admin'}!
            </span>
          </div>
          <h1 className="text-3xl font-bold mb-3" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
            Pilih Bisnis
          </h1>
          <p className="text-sm" style={{ color: '#6B7280' }}>
            Pilih bisnis yang ingin Anda kelola sekarang
          </p>
        </div>

        {/* Business Cards */}
        <div className="grid gap-4">
          {businesses.map((business, index) => (
            <motion.button
              key={business.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.1 }}
              whileHover={{ scale: 1.01, y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setActiveBusiness(business)}
              className="group w-full text-left rounded-2xl p-6 transition-all duration-200 relative overflow-hidden"
              style={{
                backgroundColor: '#1A1D27',
                border: '1px solid #2A2D3E',
              }}
            >
              {/* Hover gradient */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
                style={{ background: `linear-gradient(135deg, ${business.color}08, transparent)` }}
              />

              <div className="relative flex items-center gap-5">
                {/* Icon */}
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
                  style={{ backgroundColor: `${business.color}18`, border: `1px solid ${business.color}30` }}
                >
                  {business.icon}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg mb-0.5 truncate" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
                    {business.name}
                  </h3>
                  <p className="text-sm mb-1" style={{ color: business.color }}>
                    {business.type}
                  </p>
                  <p className="text-xs truncate" style={{ color: '#6B7280' }}>
                    {business.address}
                  </p>
                </div>

                {/* Arrow */}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 group-hover:translate-x-1"
                  style={{ backgroundColor: '#2A2D3E' }}
                >
                  <ArrowRight className="w-4 h-4" style={{ color: business.color }} />
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#6B7280' }}>
          Anda dapat berpindah bisnis kapan saja dari navbar
        </p>
      </motion.div>
    </div>
  );
}
