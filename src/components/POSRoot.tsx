import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { POSProvider, usePOS } from '@/context/POSContext';
import AuthScreen from './pos/AuthScreen';
import BusinessSelectScreen from './pos/BusinessSelectScreen';
import DashboardScreen from './pos/DashboardScreen';
import POSScreen from './pos/POSScreen';
import ProductsScreen from './pos/ProductsScreen';
import ReportsScreen from './pos/ReportsScreen';

function POSApp() {
  const { currentScreen } = usePOS();

  const screens: Record<string, React.ReactNode> = {
    auth: <AuthScreen />,
    'business-select': <BusinessSelectScreen />,
    dashboard: <DashboardScreen />,
    pos: <POSScreen />,
    products: <ProductsScreen />,
    reports: <ReportsScreen />,
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentScreen}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.15 }}
        className="w-full"
      >
        {screens[currentScreen] || <AuthScreen />}
      </motion.div>
    </AnimatePresence>
  );
}

export default function POSRoot() {
  return (
    <POSProvider>
      <POSApp />
    </POSProvider>
  );
}
