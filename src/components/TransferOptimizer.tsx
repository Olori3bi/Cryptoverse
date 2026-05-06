import React, { useState, useEffect } from 'react';
import { ArrowRight, Info, Zap, Clock, Shield, AlertCircle, Repeat, RefreshCw, CheckCircle2, ExternalLink, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { TransferRoute } from '../types';

const mockRoutes: TransferRoute[] = [
  { source: 'Binance', destination: 'Coinbase', asset: 'USDT', network: 'TRC-20', fee: 1.0, feeInUsd: 1.0, estimatedTime: '2 mins' },
  { source: 'Binance', destination: 'Coinbase', asset: 'USDT', network: 'BEP-20', fee: 0.8, feeInUsd: 0.8, estimatedTime: '5 mins' },
  { source: 'Binance', destination: 'Coinbase', asset: 'USDT', network: 'ERC-20', fee: 15.0, feeInUsd: 15.0, estimatedTime: '10 mins' },
  { source: 'Binance', destination: 'Coinbase', asset: 'USDT', network: 'Polygon', fee: 0.2, feeInUsd: 0.2, estimatedTime: '1 min' },
];

type NodeStatus = 'online' | 'maintenance' | 'congested' | 'degraded';

const platformStatus: Record<string, NodeStatus> = {
  'Binance': 'online',
  'Coinbase': 'online',
  'Kraken': 'maintenance',
  'MetaMask': 'online',
  'Uniswap': 'online',
  'Ledger': 'online'
};

const networkStatus: Record<string, NodeStatus> = {
  'TRC-20': 'online',
  'BEP-20': 'congested',
  'ERC-20': 'maintenance',
  'Polygon': 'online'
};

const swapLimits: Record<string, Record<string, number>> = {
  'USDT': { 'Binance': 100000, 'Coinbase': 50000, 'Uniswap': 250000, 'MetaMask': 10000 },
  'ETH': { 'Binance': 50, 'Coinbase': 25, 'Uniswap': 100, 'MetaMask': 5 },
  'SOL': { 'Binance': 1000, 'Coinbase': 500, 'Uniswap': 2000, 'MetaMask': 100 },
  'USDC': { 'Binance': 100000, 'Coinbase': 50000, 'Uniswap': 250000, 'MetaMask': 10000 },
};

const MOCK_RATES: Record<string, number> = {
  'USDT': 1,
  'USDC': 1,
  'ETH': 3240.50,
  'SOL': 142.20,
  'BTC': 64200.10,
  'LINK': 14.80
};

const STATUS_INFO: Record<NodeStatus, { label: string; tooltip: string }> = {
  online: { label: 'Online', tooltip: 'Protocol is fully operational and healthy' },
  maintenance: { label: 'Maintenance', tooltip: 'Scheduled downtime for security patches' },
  congested: { label: 'Congested', tooltip: 'High transaction pressure on bridge layer' },
  degraded: { label: 'Degraded', tooltip: 'Partial connectivity via secondary shards' }
};

const getStatusColor = (status: NodeStatus) => {
  switch (status) {
    case 'online': return 'bg-success';
    case 'maintenance': return 'bg-danger';
    case 'congested': return 'bg-brand';
    case 'degraded': return 'bg-warning';
    default: return 'bg-text-secondary';
  }
};

interface StatusIndicatorProps {
  entity: string;
  status: NodeStatus;
  onClick: (detail: { entity: string; status: NodeStatus }) => void;
  size?: 'sm' | 'md';
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ entity, status, onClick, size = 'md' }) => {
  const info = STATUS_INFO[status];
  return (
    <div className="relative group inline-flex items-center gap-1.5">
      <button 
        onClick={() => onClick({ entity, status })}
        className={cn(
          "rounded-full shrink-0 transition-all duration-300 transform group-hover:scale-125",
          size === 'sm' ? "w-1 h-1" : "w-1.5 h-1.5",
          getStatusColor(status),
          status !== 'online' && "cursor-pointer hover:ring-4 hover:ring-current/20"
        )}
      />
      {size === 'md' && (
        <span className="text-[8px] font-bold text-text-secondary uppercase">{info.label}</span>
      )}
      
      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-bg-surface border border-border-main rounded shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-50 whitespace-nowrap">
        <div className="flex flex-col gap-0.5">
          <span className="text-[8px] font-black text-brand uppercase tracking-widest leading-none">{info.label}</span>
          <span className="text-[9px] text-text-primary font-bold">{info.tooltip}</span>
        </div>
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-x-4 border-x-transparent border-t-4 border-t-border-main" />
      </div>
    </div>
  );
};

export const TransferOptimizer: React.FC = () => {
  const [mode, setMode] = useState<'transfer' | 'swap'>('transfer');
  const [source, setSource] = useState('Binance');
  const [destination, setDestination] = useState('Coinbase');
  const [asset, setAsset] = useState('USDT');
  const [targetAsset, setTargetAsset] = useState('BTC');
  const [amount, setAmount] = useState('1000');
  const [slippageTolerance, setSlippageTolerance] = useState('0.5');
  const [userMaxLimit, setUserMaxLimit] = useState('5000');

  // Swap State
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapStep, setSwapStep] = useState(0);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [swapTxHash, setSwapTxHash] = useState('');

  const swapSteps = [
    "Connecting to Liquidity Aggregators...",
    "Fetching executable quotes from Uniswap, Curve, and 1inch...",
    "Best route found via Uniswap V3 (Optimized)...",
    "Awaiting Wallet Signature...",
    "Broadcasting Transaction to Network...",
    "Synchronizing Ledger..."
  ];

  // Detail states
  const [activeStatusDetail, setActiveStatusDetail] = useState<{ entity: string; status: NodeStatus } | null>(null);

  const getEstimatedOutput = () => {
    const fromRate = MOCK_RATES[asset] || 1;
    const toRate = MOCK_RATES[targetAsset] || 1;
    const numAmount = parseFloat(amount) || 0;
    const slippage = parseFloat(slippageTolerance) || 0.5;
    
    const baseOutput = (numAmount * fromRate) / toRate;
    const minOutput = baseOutput * (1 - slippage / 100);
    
    return {
      expected: baseOutput.toFixed(6),
      minimum: minOutput.toFixed(6),
      valueInUsd: (numAmount * fromRate).toLocaleString()
    };
  };

  const currentOutput = getEstimatedOutput();

  const getSwapRoutes = (): TransferRoute[] => {
    if (mode === 'transfer') return mockRoutes;
    
    // Generate specialized swap routes with varying fees/times
    return [
      { source: source, destination: 'Uniswap V3', asset: targetAsset, network: asset + ' Bridge', fee: 0.003, feeInUsd: parseFloat(amount) * (MOCK_RATES[asset] || 1) * 0.003, estimatedTime: '12s' },
      { source: source, destination: 'Curve', asset: targetAsset, network: 'StableSwap', fee: 0.0004, feeInUsd: parseFloat(amount) * (MOCK_RATES[asset] || 1) * 0.0004, estimatedTime: '45s' },
      { source: source, destination: '1inch', asset: targetAsset, network: 'Aggregation', fee: 0.002, feeInUsd: parseFloat(amount) * (MOCK_RATES[asset] || 1) * 0.002, estimatedTime: '18s' },
    ].sort((a, b) => a.feeInUsd - b.feeInUsd);
  };

  const routes = getSwapRoutes();
  const bestRoute = routes[0];

  const getStatusMessage = (status: NodeStatus) => {
    switch (status) {
      case 'maintenance': return {
        title: 'Scheduled Maintenance',
        desc: 'Core infrastructure upgrade in progress. Withdrawals and deposits are temporarily queued.',
        eta: '45 mins',
        impact: 'High',
        advice: 'Protocol upgrades are performed to enhance security and throughput. Please suspend mission-critical transfers during this window.',
        link: { label: 'Status Page', url: 'https://status.protocol.io' }
      };
      case 'congested': return {
        title: 'Network Congestion',
        desc: 'High transaction volume detected. Gas prices are elevated and settlement times may be delayed.',
        eta: 'Variable',
        impact: 'Medium',
        advice: 'Consider increasing your gas limit or scheduling non-urgent swaps for off-peak hours (GMT 02:00-05:00).',
        link: { label: 'Gas Tracker', url: 'https://etherscan.io/gastracker' }
      };
      case 'degraded': return {
        title: 'Service Degradation',
        desc: 'Partial outage in API gateway. Some price quotes may be stale.',
        eta: '2 hours',
        impact: 'Medium',
        advice: 'Price accuracy cannot be guaranteed at this moment. Route liquidity through alternative L2 bridge providers if possible.',
        link: { label: 'Help Desk', url: 'https://help.aggregator.io' }
      };
      default: return null;
    }
  };

  const handleSwap = async () => {
    const currentLimit = swapLimits[asset]?.[source] || 1000;
    const numAmount = parseFloat(amount);
    
    if (numAmount > currentLimit || numAmount > parseFloat(userMaxLimit)) {
      setActiveStatusDetail({ 
        entity: 'Security Module', 
        status: 'degraded' 
      });
      return;
    }

    setIsSwapping(true);
    setSwapStep(0);
    setShowSwapModal(true);

    for (let i = 0; i < swapSteps.length; i++) {
       setSwapStep(i);
       await new Promise(resolve => setTimeout(resolve, 1200 + Math.random() * 800));
    }
    
    setSwapTxHash('0x' + Array.from({length: 40}, () => Math.floor(Math.random() * 16).toString(16)).join(''));
    setIsSwapping(false);
  };
  
  const statusDetail = activeStatusDetail ? getStatusMessage(activeStatusDetail.status) : null;
  
  return (
    <div className="space-y-6">
      <header className="min-h-[64px] flex flex-col md:flex-row items-start md:items-center justify-between bg-bg-main mb-8 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary uppercase">Strategy Optimizer</h1>
          <p className="text-[10px] text-text-secondary uppercase font-bold tracking-widest mt-1">Cross-Protocol Liquidity & Swap Router</p>
        </div>
        <div className="flex bg-bg-hover p-1 rounded border border-border-main w-full md:w-auto">
          <button 
            onClick={() => setMode('transfer')}
            className={cn(
              "flex-1 md:flex-none px-6 py-2 md:py-1 text-[10px] font-black uppercase tracking-widest rounded transition-all",
              mode === 'transfer' ? "bg-brand text-bg-main shadow-lg" : "text-text-secondary hover:text-white"
            )}
          >
            Transfer
          </button>
          <button 
            onClick={() => setMode('swap')}
            className={cn(
              "flex-1 md:flex-none px-6 py-2 md:py-1 text-[10px] font-black uppercase tracking-widest rounded transition-all",
              mode === 'swap' ? "bg-brand text-bg-main shadow-lg" : "text-text-secondary hover:text-white"
            )}
          >
            Swap
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Side */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-bg-surface border border-border-main p-6 rounded-xl space-y-4 shadow-2xl">
            {mode === 'transfer' ? (
              <>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-text-secondary text-[10px] font-bold uppercase tracking-wider">Origin Exchange</label>
                    <div className="bg-bg-hover px-2 py-0.5 rounded-full border border-border-main">
                      <StatusIndicator 
                        entity={source} 
                        status={platformStatus[source] || 'online'} 
                        onClick={setActiveStatusDetail} 
                      />
                    </div>
                  </div>
                  <select 
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-brand/50 text-sm font-medium"
                  >
                    <option value="Binance">Binance Node Alpha</option>
                    <option value="Coinbase">Coinbase Pro</option>
                    <option value="Kraken">Kraken Global</option>
                    <option value="MetaMask">MetaMask (Self-Custody)</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-text-secondary text-[10px] font-bold uppercase tracking-wider">Target Destination</label>
                    <div className="bg-bg-hover px-2 py-0.5 rounded-full border border-border-main">
                      <StatusIndicator 
                        entity={destination} 
                        status={platformStatus[destination] || 'online'} 
                        onClick={setActiveStatusDetail} 
                      />
                    </div>
                  </div>
                  <select 
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-brand/50 text-sm font-medium"
                  >
                    <option value="Coinbase">Coinbase Pro</option>
                    <option value="Binance">Binance Node Alpha</option>
                    <option value="Kraken">Kraken Global</option>
                    <option value="Ledger">Hardware Vault</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-text-secondary text-[10px] font-bold uppercase tracking-wider">Target Platform</label>
                    <div className="bg-bg-hover px-2 py-0.5 rounded-full border border-border-main">
                      <StatusIndicator 
                        entity={source} 
                        status={platformStatus[source] || 'online'} 
                        onClick={setActiveStatusDetail} 
                      />
                    </div>
                  </div>
                  <select 
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-brand/50 text-sm font-medium"
                  >
                    <option value="Binance">Binance Node Alpha</option>
                    <option value="Coinbase">Coinbase Pro</option>
                    <option value="Uniswap">Uniswap Protocol</option>
                    <option value="MetaMask">MetaMask Swaps</option>
                  </select>
                </div>

                <div className="p-3 bg-bg-hover/50 border border-dashed border-border-main rounded text-center">
                   <Repeat className="w-4 h-4 mx-auto text-brand/50" />
                </div>

                <div>
                  <label className="block text-text-secondary text-[10px] font-bold uppercase tracking-wider mb-2">Swap To Asset</label>
                  <select 
                    value={targetAsset}
                    onChange={(e) => setTargetAsset(e.target.value)}
                    className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-4 py-3 focus:outline-none focus:ring-1 focus:ring-brand/50 text-sm font-medium"
                  >
                    <option value="BTC">BTC (Bitcoin)</option>
                    <option value="ETH">ETH (Ethereum)</option>
                    <option value="SOL">SOL (Solana)</option>
                    <option value="LINK">LINK (Chainlink)</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-text-secondary text-[10px] font-bold uppercase tracking-wider">
                  {mode === 'transfer' ? 'Liquidity Asset & Volume' : 'Sell Volume'}
                </label>
                {mode === 'swap' && (
                  <div className="flex items-center gap-1 text-[8px] font-black uppercase text-brand">
                    <Shield className="w-2.5 h-2.5" />
                    Limit: {swapLimits[asset]?.[source] || 1000} {asset}
                  </div>
                )}
              </div>
              <div className="flex space-x-2">
                <select 
                  value={asset}
                  onChange={(e) => setAsset(e.target.value)}
                  className="w-1/3 bg-bg-hover border border-border-main text-text-primary rounded px-2 py-3 focus:outline-none text-xs font-bold"
                >
                  <option value="USDT">USDT</option>
                  <option value="ETH">ETH</option>
                  <option value="SOL">SOL</option>
                  <option value="USDC">USDC</option>
                </select>
                <div className="relative w-2/3">
                  <input 
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={cn(
                      "w-full bg-bg-hover border text-text-primary rounded px-4 py-3 focus:outline-none focus:ring-1 text-sm font-mono transition-colors",
                      parseFloat(amount) > (swapLimits[asset]?.[source] || 1000) 
                        ? "border-danger ring-danger/20" 
                        : "border-border-main focus:ring-brand/50"
                    )}
                    placeholder="0.00"
                  />
                  {parseFloat(amount) > (swapLimits[asset]?.[source] || 1000) && (
                    <div className="absolute -bottom-4 right-0 flex items-center gap-1 text-[8px] font-bold text-danger uppercase">
                      <AlertCircle className="w-2.5 h-2.5" />
                      Exceeds Protocol Cap
                    </div>
                  )}
                </div>
              </div>
            </div>

            {mode === 'swap' && (
              <div className="pt-4 border-t border-border-main/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-text-secondary text-[10px] font-bold uppercase tracking-wider">Safety Max Limit</label>
                    <p className="text-[8px] text-text-secondary/60 uppercase font-medium">Auto-reject swaps above this value</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono font-bold text-text-primary">${parseFloat(userMaxLimit).toLocaleString()}</span>
                  </div>
                </div>
                <div className="px-1">
                  <input 
                    type="range"
                    min="100"
                    max="50000"
                    step="100"
                    value={userMaxLimit}
                    onChange={(e) => setUserMaxLimit(e.target.value)}
                    className="w-full h-1 bg-bg-hover rounded-lg appearance-none cursor-pointer accent-brand"
                  />
                </div>
              </div>
            )}

            {mode === 'swap' && (
              <div className="space-y-4 pt-4 border-t border-border-main/50">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">Slippage Tolerance</label>
                  <span className="text-[10px] font-mono font-bold text-brand">{slippageTolerance}%</span>
                </div>
                
                <div className="space-y-4">
                  {/* Slider Control */}
                  <div className="px-1">
                    <input 
                      type="range"
                      min="0"
                      max="5"
                      step="0.1"
                      value={slippageTolerance}
                      onChange={(e) => setSlippageTolerance(e.target.value)}
                      className="w-full h-1 bg-bg-hover rounded-lg appearance-none cursor-pointer accent-brand"
                    />
                    <div className="flex justify-between mt-2">
                       <span className="text-[8px] font-bold text-text-secondary uppercase tracking-tighter">0.1%</span>
                       <span className="text-[8px] font-bold text-text-secondary uppercase tracking-tighter">2.5%</span>
                       <span className="text-[8px] font-bold text-text-secondary uppercase tracking-tighter">5.0%</span>
                    </div>
                  </div>

                  {/* Quick Select & Custom Input Row */}
                  <div className="flex justify-between items-center gap-2">
                    <div className="flex gap-1.5">
                      {['0.1', '0.5', '1.0'].map((val) => (
                        <button
                          key={val}
                          onClick={() => setSlippageTolerance(val)}
                          className={cn(
                            "px-2.5 py-1 rounded text-[9px] font-bold border transition-all",
                            slippageTolerance === val 
                              ? "bg-brand/10 border-brand text-brand" 
                              : "bg-bg-hover border-border-main text-text-secondary hover:text-white"
                          )}
                        >
                          {val}%
                        </button>
                      ))}
                    </div>
                    
                    <div className="relative flex-1 max-w-[80px]">
                      <input
                        type="number"
                        value={slippageTolerance}
                        onChange={(e) => setSlippageTolerance(e.target.value)}
                        className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-2 py-1.5 text-[10px] font-mono outline-none focus:border-brand/50 text-right pr-4"
                        placeholder="Custom"
                        step="0.1"
                        min="0"
                        max="100"
                      />
                      <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[8px] font-bold text-text-secondary uppercase">%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {mode === 'swap' && (
              <div className="bg-bg-hover/50 border border-brand/20 p-4 rounded-xl space-y-3 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between">
                   <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">Estimated Receiving</span>
                   <span className="text-xs font-mono font-bold text-success">≈ {currentOutput.expected} {targetAsset}</span>
                </div>
                <div className="flex items-center justify-between">
                   <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">Minimum Received</span>
                   <span className="text-[10px] font-mono text-text-primary">{currentOutput.minimum} {targetAsset}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border-main/50">
                   <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">Value in USD</span>
                   <span className="text-[10px] font-mono text-text-primary font-bold">${currentOutput.valueInUsd}</span>
                </div>
              </div>
            )}

            <button 
              onClick={mode === 'swap' ? handleSwap : undefined}
              disabled={mode === 'swap' && (parseFloat(amount) > (swapLimits[asset]?.[source] || 1000) || parseFloat(amount) <= 0)}
              className={cn(
                "w-full bg-brand text-bg-main font-black py-4 rounded uppercase tracking-widest text-xs hover:opacity-90 transition-all flex items-center justify-center space-x-2 shadow-lg shadow-brand/10 active:scale-95 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed",
              )}
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>{mode === 'transfer' ? 'Route Discovery' : 'Execute Core Swap'}</span>
            </button>
          </div>


          <div className="bg-brand/5 border border-brand/20 p-6 rounded-xl">
            <div className="flex items-start space-x-3">
              <Info className="w-4 h-4 text-brand shrink-0 mt-0.5" />
              <div>
                <h4 className="text-brand font-bold text-[10px] uppercase tracking-wider">Protocol Optimization</h4>
                <p className="text-text-secondary text-[10px] mt-2 leading-relaxed">
                  Switching to <strong className="text-text-primary">Polygon</strong> protocol reduces gas consumption by <span className="text-success font-bold font-mono">92.4%</span> for this route.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Results Side */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex justify-between items-center mb-4">
             <h3 className="text-xs font-bold text-text-secondary uppercase tracking-widest">
               {routes.length} Available {mode === 'swap' ? 'Swap Routes' : 'Liquidity Paths'}
             </h3>
             <StatusIndicator 
               entity="Global Network" 
               status="online" 
               onClick={setActiveStatusDetail} 
             />
          </div>

          <div className="space-y-2">
            {routes.map((route, idx) => (
              <div 
                key={idx}
                className={cn(
                  "relative bg-bg-surface border p-5 rounded-lg group transition-all",
                  route === bestRoute ? "border-brand/40 bg-brand/[0.03]" : "border-border-main hover:bg-bg-hover"
                )}
              >
                {route === bestRoute && (
                  <div className="absolute top-2 right-4 text-brand text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 border border-brand/30 rounded">
                    {mode === 'swap' ? 'BEST VALUE' : 'OPTIMIZED'}
                  </div>
                )}
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-center justify-between sm:justify-start sm:space-x-8 w-full sm:w-auto">
                    <div className="flex items-center space-x-2 md:space-x-4 text-text-primary">
                      <div className="flex items-center gap-1.5">
                        <StatusIndicator 
                          entity={route.source} 
                          status={platformStatus[route.source] || 'online'} 
                          onClick={setActiveStatusDetail}
                          size="sm"
                        />
                        <div className="text-[11px] md:text-xs font-bold tracking-tight">{route.source}</div>
                      </div>
                      <ArrowRight className="w-3 h-3 text-text-secondary shrink-0" />
                      <div className="flex items-center gap-1.5">
                        <StatusIndicator 
                          entity={route.destination} 
                          status={platformStatus[route.destination] || 'online'} 
                          onClick={setActiveStatusDetail}
                          size="sm"
                        />
                        <div className="text-[11px] md:text-xs font-bold tracking-tight">{route.destination}</div>
                      </div>
                    </div>
                    <div className="hidden sm:block h-8 w-px bg-border-main"></div>
                    <div className="text-right sm:text-left">
                      <div className="flex items-center gap-1.5 mb-1.5 justify-end sm:justify-start">
                        <div className="text-[10px] text-text-secondary font-bold uppercase tracking-widest leading-none">
                          {mode === 'swap' ? 'Protocol' : 'Net'}
                        </div>
                        <StatusIndicator 
                          entity={route.network} 
                          status={networkStatus[route.network] || 'online'} 
                          onClick={setActiveStatusDetail}
                          size="sm"
                        />
                      </div>
                      <div className="text-[11px] md:text-xs text-text-primary font-bold">{route.network}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 md:gap-10 w-full sm:w-auto">
                    <div className="text-right">
                      <div className="text-[10px] text-text-secondary font-bold uppercase tracking-widest leading-none">
                        {mode === 'swap' ? 'Gas+Fee' : 'Toll'}
                      </div>
                      <div className="text-[11px] md:text-xs text-text-primary font-bold mt-1.5 font-mono">${route.feeInUsd.toFixed(2)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-text-secondary font-bold uppercase tracking-widest leading-none">
                        {mode === 'swap' ? 'Settle' : 'ETA'}
                      </div>
                      <div className="text-[11px] md:text-xs text-text-primary font-bold mt-1.5 flex items-center justify-end font-mono">
                        <Clock className="w-3 h-3 mr-1 text-text-secondary" />
                        {route.estimatedTime}
                      </div>
                    </div>
                    <button className={cn(
                      "flex-1 sm:flex-none px-4 md:px-6 py-2.5 sm:py-1.5 rounded text-[10px] font-black uppercase tracking-widest transition-all",
                      route === bestRoute ? "bg-brand text-bg-main shadow-lg" : "bg-bg-hover text-text-primary border border-border-main hover:bg-white/10"
                    )}>
                      {mode === 'swap' ? 'Swap' : 'Execute'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 bg-bg-surface border border-dashed border-border-main rounded-xl mt-6">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-text-primary font-bold text-xs uppercase tracking-widest flex items-center">
                 <Shield className="w-3 h-3 mr-2 text-brand" />
                 Compliance & Safety
               </h3>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
               {[
                 'Verification of multi-sig destination',
                 'Network protocol parity check',
                 'Atomic swap bridge confirmation',
                 'Dynamic fee recalculation active'
               ].map((text, i) => (
                 <div key={i} className="flex items-center space-x-3 text-text-secondary text-[10px]">
                   <div className="w-1 h-1 bg-brand rounded-full"></div>
                   <span className="font-medium">{text}</span>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>

      {/* Swap Execution Modal */}
      {showSwapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-main/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-bg-surface border border-border-main w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-4 border-b border-border-main flex items-center justify-between bg-bg-hover/30">
               <div className="flex items-center gap-2">
                 <Repeat className="w-3.5 h-3.5 text-brand" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">DEX Aggregator v.4.2</span>
               </div>
               {!isSwapping && (
                 <button onClick={() => setShowSwapModal(false)} className="text-text-secondary hover:text-white transition-colors">
                   <X className="w-4 h-4" />
                 </button>
               )}
            </div>
            
            <div className="p-8 space-y-8">
              {isSwapping ? (
                <div className="space-y-6 text-center animate-in fade-in">
                  <div className="relative w-20 h-20 mx-auto">
                    <div className="absolute inset-0 border-2 border-brand/20 rounded-full"></div>
                    <div className="absolute inset-0 border-2 border-t-brand rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] text-brand font-bold">
                       {Math.round(((swapStep + 1) / swapSteps.length) * 100)}%
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                     <h4 className="text-xs font-bold text-text-primary uppercase tracking-widest animate-pulse">
                       {swapSteps[swapStep]}
                     </h4>
                     <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight px-4">
                       Swapping {amount} {asset} for {targetAsset} @ {slippageTolerance}% Slippage
                     </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 animate-in zoom-in-95">
                  <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto border border-success/30">
                    <CheckCircle2 className="w-8 h-8 text-success" />
                  </div>
                  
                  <div className="text-center space-y-2">
                     <h4 className="text-xs font-bold text-success uppercase tracking-widest">Swap Successful</h4>
                     <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight">
                       Assets correctly settled across cross-chain bridges.
                     </p>
                  </div>

                  <div className="bg-bg-hover border border-border-main rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-border-main/50">
                       <span className="text-[9px] text-text-secondary uppercase font-bold">Network Hash</span>
                       <span className="text-[10px] font-mono text-white truncate max-w-[120px]">{swapTxHash}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                       <span className="text-text-secondary uppercase font-bold">Total Volume</span>
                       <span className="text-white font-bold">{amount} {asset}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                       <span className="text-text-secondary uppercase font-bold">Swap Output</span>
                       <span className="text-success font-bold">~{currentOutput.expected} {targetAsset}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button 
                      onClick={() => window.open(`https://etherscan.io/tx/${swapTxHash}`)}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-white/5 border border-border-main rounded text-[9px] font-black uppercase tracking-widest text-text-primary hover:bg-white/10 transition-all"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Explorer
                    </button>
                    <button 
                      onClick={() => setShowSwapModal(false)}
                      className="px-4 py-2 bg-brand text-bg-main rounded text-[9px] font-black uppercase tracking-widest hover:opacity-90 shadow-xl shadow-brand/20 transition-all"
                    >
                      Close Window
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-bg-hover/50 border-t border-border-main text-center">
               <p className="text-[8px] text-text-secondary uppercase font-black tracking-widest">
                 Protected by MPC Threshold Signatures & Zero-Knowledge Proofs
               </p>
            </div>
          </div>
        </div>
      )}

      {/* Status Detail Modal */}
      {statusDetail && activeStatusDetail && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-bg-main/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-bg-surface border border-border-main w-full max-w-xs rounded-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-border-main flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full animate-pulse", getStatusColor(activeStatusDetail.status))} />
                <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">{activeStatusDetail.entity} Report</span>
              </div>
              <button onClick={() => setActiveStatusDetail(null)} className="text-text-secondary hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <h4 className={cn("text-xs font-black uppercase tracking-widest", 
                  activeStatusDetail.status === 'maintenance' ? 'text-brand' : 
                  activeStatusDetail.status === 'congested' ? 'text-warning' : 'text-danger'
                )}>
                  {statusDetail.title}
                </h4>
                <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight leading-relaxed">
                  {statusDetail.desc}
                </p>
              </div>

              <div className="space-y-4 py-4 border-y border-border-main/50">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-[8px] text-text-secondary uppercase font-black tracking-widest mb-1">Impact Level</div>
                    <div className="text-[10px] font-bold text-text-primary uppercase tracking-tight">{statusDetail.impact}</div>
                  </div>
                  <div>
                    <div className="text-[8px] text-text-secondary uppercase font-black tracking-widest mb-1">Est. Resolution</div>
                    <div className="text-[10px] font-bold text-text-primary uppercase tracking-tight">{statusDetail.eta}</div>
                  </div>
                </div>

                {statusDetail.advice && (
                  <div className="p-3 bg-bg-hover/50 rounded border border-border-main/30 border-dashed">
                    <div className="text-[8px] text-brand uppercase font-black tracking-widest mb-1.5 flex items-center gap-1.5">
                      <Shield className="w-2.5 h-2.5" />
                      Actionable Advice
                    </div>
                    <p className="text-[9px] text-text-primary font-medium leading-relaxed italic">
                      "{statusDetail.advice}"
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {statusDetail.link && (
                  <button 
                    onClick={() => window.open(statusDetail.link?.url)}
                    className="w-full bg-brand/10 text-brand border border-brand/30 py-2.5 rounded text-[10px] font-black uppercase tracking-widest hover:bg-brand/20 transition-all flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {statusDetail.link.label}
                  </button>
                )}
                <button 
                  onClick={() => setActiveStatusDetail(null)}
                  className="w-full bg-bg-hover text-text-primary border border-border-main py-2.5 rounded text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all"
                >
                  Close Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
