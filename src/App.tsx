/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { WalletsManager } from './components/WalletsManager';
import { TransferOptimizer } from './components/TransferOptimizer';
import { Settings } from './components/Settings';
import { Asset, Platform, Transaction } from './types';
import { motion, AnimatePresence } from 'motion/react';

// Mock Data
const MOCK_ASSETS: Asset[] = [
  { id: '1', symbol: 'BTC', name: 'Bitcoin', balance: 0.85, price: 65000, value: 55250, change24h: 2.5, platform: 'Binance' },
  { id: '2', symbol: 'ETH', name: 'Ethereum', balance: 12.4, price: 3400, value: 42160, change24h: -1.2, platform: 'Coinbase' },
  { id: '3', symbol: 'SOL', name: 'Solana', balance: 145, price: 140, value: 20300, change24h: 8.4, platform: 'Phantom' },
  { id: '4', symbol: 'USDT', name: 'Tether', balance: 5000, price: 1, value: 5000, change24h: 0.01, platform: 'Binance' },
  { id: '5', symbol: 'LINK', name: 'Chainlink', balance: 250, price: 18, value: 4500, change24h: -3.5, platform: 'Kraken' },
];

const MOCK_PLATFORMS: Platform[] = [
  { id: 'p1', name: 'Binance', type: 'exchange', status: 'connected', balance: 60250 },
  { id: 'p2', name: 'Coinbase', type: 'exchange', status: 'connected', balance: 42160 },
  { id: 'p3', name: 'Phantom', type: 'wallet', status: 'connected', balance: 20300 },
  { id: 'p4', name: 'Kraken', type: 'exchange', status: 'connected', balance: 4500 },
];

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', assetSymbol: 'BTC', type: 'buy', amount: 0.05, valueUsd: 3250, date: '2026-05-05 14:30', platform: 'Binance', status: 'completed' },
  { id: 't2', assetSymbol: 'ETH', type: 'sell', amount: 1.2, valueUsd: 4080, date: '2026-05-04 09:15', platform: 'Coinbase', status: 'completed' },
  { id: 't3', assetSymbol: 'SOL', type: 'transfer', amount: 10, valueUsd: 1400, date: '2026-05-04 11:45', platform: 'Phantom', status: 'completed' },
  { id: 't4', assetSymbol: 'USDT', type: 'deposit', amount: 5000, valueUsd: 5000, date: '2026-05-03 16:20', platform: 'Binance', status: 'completed' },
  { id: 't5', assetSymbol: 'BTC', type: 'withdrawal', amount: 0.02, valueUsd: 1300, date: '2026-05-02 20:10', platform: 'Binance', status: 'completed' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard assets={MOCK_ASSETS} platforms={MOCK_PLATFORMS} transactions={MOCK_TRANSACTIONS} />;
      case 'wallets':
        return <WalletsManager platforms={MOCK_PLATFORMS} />;
      case 'transfers':
        return <TransferOptimizer />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard assets={MOCK_ASSETS} platforms={MOCK_PLATFORMS} />;
    }
  };

  return (
    <div className="flex h-screen bg-bg-main overflow-hidden text-text-primary">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 h-screen overflow-y-auto scroll-smooth">
        <div className="max-w-7xl mx-auto p-4 md:p-8 pb-24 md:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: 'linear' }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

