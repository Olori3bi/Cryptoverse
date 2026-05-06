import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Star, TrendingUp, TrendingDown, DollarSign, Wallet, Sparkles, Loader2, ArrowUpRight, ArrowDownLeft, Repeat, Download, Upload, Search } from 'lucide-react';
import { Asset, Platform, Transaction } from '../types';
import { cn } from '../lib/utils';
import { getPortfolioInsights, getPortfolioRebalancingSuggestions } from '../services/geminiService';

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#6366f1', '#f59e0b'];

const data = [
  { name: 'Mon', value: 42000 },
  { name: 'Tue', value: 43500 },
  { name: 'Wed', value: 41000 },
  { name: 'Thu', value: 44800 },
  { name: 'Fri', value: 46200 },
  { name: 'Sat', value: 45900 },
  { name: 'Sun', value: 47200 },
];

interface DashboardProps {
  assets: Asset[];
  platforms: Platform[];
  transactions: Transaction[];
}

export const Dashboard: React.FC<DashboardProps> = ({ assets, platforms, transactions }) => {
  const [insights, setInsights] = useState<string[]>([]);
  const [rebalancingSuggestions, setRebalancingSuggestions] = useState<string[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('favorite_assets');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    setFavorites(newFavorites);
    localStorage.setItem('favorite_assets', JSON.stringify(Array.from(newFavorites)));
  };

  const totalBalance = platforms.reduce((acc, p) => acc + p.balance, 0);

  const filteredAssets = assets
    .filter(asset => 
      asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      asset.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const aFav = favorites.has(a.id);
      const bFav = favorites.has(b.id);
      if (aFav && !bFav) return -1;
      if (!aFav && bFav) return 1;
      return b.value - a.value; // Sort by value if both are favorites or neither
    });

  useEffect(() => {
    async function loadInsights() {
      try {
        const data = await getPortfolioInsights(assets);
        setInsights(data);
      } catch (err) {
        setInsights(["Connect your portfolio to get AI insights."]);
      } finally {
        setLoadingInsights(false);
      }
    }

    async function loadSuggestions() {
      try {
        const data = await getPortfolioRebalancingSuggestions(assets, favorites, totalBalance);
        setRebalancingSuggestions(data);
      } catch (err) {
        setRebalancingSuggestions(["Rebalancing suggestions currently unavailable."]);
      } finally {
        setLoadingSuggestions(false);
      }
    }

    loadInsights();
    loadSuggestions();
  }, [assets, favorites, totalBalance]);
  
  return (
    <div className="space-y-6">
      <header className="min-h-[64px] flex flex-col md:flex-row items-start md:items-center justify-between bg-bg-main mb-8 gap-4">
        <div className="flex gap-4 md:gap-8 w-full md:w-auto">
          <div className="flex flex-col">
            <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider">Total Balance</span>
            <span className="text-lg md:text-xl font-bold text-text-primary">
              ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              <span className="text-success text-[10px] md:text-xs font-normal ml-2">+4.2%</span>
            </span>
          </div>
          <div className="flex flex-col border-l border-border-main pl-4 md:pl-8">
            <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider">24h Profit</span>
            <span className="text-lg md:text-xl font-bold text-success">+$5,820</span>
          </div>
        </div>
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 border-2 border-bg-main"></div>
            <div className="w-8 h-8 rounded-full bg-orange-500 border-2 border-bg-main"></div>
            <div className="w-8 h-8 rounded-full bg-gray-700 border-2 border-bg-main"></div>
          </div>
          <button className="bg-brand text-bg-main px-4 md:px-6 py-2 rounded font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity whitespace-nowrap">
            Connect Wallet
          </button>
        </div>
      </header>

      {/* Favorites Spotlight */}
      {assets.some(a => favorites.has(a.id)) && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
            {assets.filter(a => favorites.has(a.id)).sort((a,b) => b.value - a.value).map((asset) => (
              <div key={asset.id} className="bg-bg-surface border border-brand/20 rounded-xl p-3 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-1">
                  <Star className="w-2.5 h-2.5 text-brand fill-current" />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-bg-hover flex items-center justify-center text-[8px] font-black italic">
                      {asset.symbol[0]}
                    </div>
                    <span className="text-[10px] font-bold text-text-primary uppercase tracking-tight truncate">{asset.name}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-xs font-bold text-text-primary leading-none">${asset.value.toLocaleString()}</span>
                    <div className={cn(
                      "text-[8px] font-bold mt-0.5",
                      asset.change24h >= 0 ? "text-success" : "text-danger"
                    )}>
                      {asset.change24h >= 0 ? '+' : ''}{asset.change24h}%
                    </div>
                  </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-brand/10 group-hover:bg-brand/30 transition-colors" />
              </div>
            ))}
          </div>
          
          {/* Rebalancing Banner */}
          {!loadingSuggestions && rebalancingSuggestions.length > 0 && (
            <div className="bg-brand/5 border border-brand/20 rounded-xl p-4 flex items-start gap-4 animate-in zoom-in-95 duration-500">
              <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center shrink-0 border border-brand/20">
                <Sparkles className="w-5 h-5 text-brand" />
              </div>
              <div className="space-y-1">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-brand">AI Rebalancing Protocol</h4>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {rebalancingSuggestions.map((suggestion, idx) => (
                    <p key={idx} className="text-[11px] text-text-primary font-medium flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-brand" />
                      {suggestion}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-bg-surface rounded-xl border border-border-main p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-text-primary">Portfolio Performance</h3>
            <div className="flex gap-4 text-[10px] font-bold text-text-secondary">
              {['1H', '1D', '1W', '1M', 'ALL'].map((p) => (
                <span key={p} className={cn("hover:text-white cursor-pointer transition-colors", p === '1W' ? "text-brand" : "")}>
                  {p}
                </span>
              ))}
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F3BA2F" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#F3BA2F" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E2329', border: '1px solid #2B2F36', borderRadius: '4px', fontSize: '12px' }}
                  itemStyle={{ color: '#EAECEF' }}
                />
                <Area type="monotone" dataKey="value" stroke="#F3BA2F" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1 bg-bg-surface rounded-xl border border-border-main p-6 overflow-hidden flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-text-primary text-xs uppercase tracking-widest">Asset Distribution</h3>
          </div>
          <div className="h-[200px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={assets.filter(a => favorites.has(a.id) || a.value > totalBalance * 0.05).map(a => ({
                    name: a.symbol,
                    value: a.value,
                    isFavorite: favorites.has(a.id)
                  }))}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {assets.filter(a => favorites.has(a.id) || a.value > totalBalance * 0.05).map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={favorites.has(entry.id) ? '#F3BA2F' : COLORS[index % COLORS.length]} 
                      stroke={favorites.has(entry.id) ? '#F3BA2F' : 'transparent'}
                      strokeWidth={favorites.has(entry.id) ? 2 : 0}
                    />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#1E2329', border: '1px solid #2B2F36', borderRadius: '4px', fontSize: '10px' }}
                   itemStyle={{ color: '#EAECEF' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {assets.filter(a => favorites.has(a.id)).slice(0, 4).map((a, i) => (
              <div key={a.id} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-brand" />
                <span className="text-[9px] font-bold text-text-secondary uppercase">{a.symbol}</span>
                <span className="text-[9px] font-mono text-text-primary ml-auto">{Math.round((a.value / totalBalance) * 100)}%</span>
              </div>
            ))}
          </div>
          <div className="mt-8 pt-6 border-t border-border-main">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider flex items-center">
                <Sparkles className="w-3 h-3 mr-2 text-brand" />
                AI Insights
              </span>
            </div>
            <div className="space-y-3">
              {loadingInsights ? (
                <div className="flex items-center space-x-2 text-text-secondary text-[10px] animate-pulse">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Analyzing...</span>
                </div>
              ) : (
                insights.slice(0, 1).map((insight, idx) => (
                  <div key={idx} className="text-[11px] leading-relaxed text-text-secondary border-l-2 border-brand/30 pl-3 py-1 italic">
                    {insight}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Asset Table */}
      <div className="bg-bg-surface rounded-xl border border-border-main overflow-hidden">
        <div className="p-4 border-b border-border-main bg-bg-hover flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="font-bold text-text-primary text-xs uppercase tracking-widest">Asset Holdings</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-secondary" />
            <input 
              type="text" 
              placeholder="Filter by name or symbol..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-bg-main border border-border-main rounded px-9 py-1.5 text-[11px] text-text-primary placeholder:text-text-secondary/50 outline-none focus:border-brand/50 w-full md:w-64 transition-all"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[600px] md:min-w-full">
            <thead className="bg-bg-hover/30 text-text-secondary border-b border-border-main">
              <tr>
                <th className="p-4 font-normal text-xs uppercase tracking-wider w-10"></th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Asset</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Price</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Balance</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Value</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider text-right">24h Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main/50">
              {filteredAssets.map((asset) => (
                <tr key={asset.id} className={cn("hover:bg-bg-hover/50 transition-colors group", favorites.has(asset.id) && "bg-brand/5")}>
                  <td className="p-4">
                    <button 
                      onClick={(e) => toggleFavorite(asset.id, e)}
                      className={cn(
                        "transition-all duration-300 transform hover:scale-125",
                        favorites.has(asset.id) ? "text-brand" : "text-text-secondary/30 group-hover:text-text-secondary opacity-0 group-hover:opacity-100 focus:opacity-100"
                      )}
                    >
                      <Star className={cn("w-3.5 h-3.5", favorites.has(asset.id) && "fill-current")} />
                    </button>
                  </td>
                  <td className="p-4 flex items-center gap-3 font-bold text-text-primary">
                    <div className="relative w-6 h-6 flex-shrink-0">
                      <img 
                        src={`https://assets.coincap.io/assets/icons/${asset.symbol.toLowerCase()}@2x.png`} 
                        alt={asset.symbol}
                        className="w-6 h-6 rounded-full bg-bg-hover relative z-10"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.opacity = '0';
                        }}
                      />
                      <div className="absolute inset-0 bg-brand rounded-full flex items-center justify-center text-[10px] text-bg-main italic font-black">
                        {asset.symbol[0]}
                      </div>
                    </div>
                    <div>
                      <div className="text-text-primary whitespace-nowrap">{asset.name}</div>
                      <div className="text-[10px] text-text-secondary uppercase tracking-widest leading-none">{asset.symbol}</div>
                    </div>
                  </td>
                  <td className="p-4 text-text-secondary font-mono text-xs md:text-sm">${asset.price.toLocaleString()}</td>
                  <td className="p-4 text-text-secondary font-mono text-xs md:text-sm whitespace-nowrap">{asset.balance} {asset.symbol}</td>
                  <td className="p-4 text-text-primary font-bold font-mono text-xs md:text-sm">${asset.value.toLocaleString()}</td>
                  <td className={cn(
                    "p-4 text-right font-bold font-mono text-xs md:text-sm",
                    asset.change24h >= 0 ? "text-success" : "text-danger"
                  )}>
                    {asset.change24h >= 0 ? '+' : ''}{asset.change24h}%
                  </td>
                </tr>
              ))}
              {filteredAssets.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-text-secondary italic text-xs">
                    No assets found matching "{searchTerm}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-bg-surface rounded-xl border border-border-main overflow-hidden mt-6">
        <div className="p-4 border-b border-border-main bg-bg-hover flex justify-between items-center">
          <h3 className="font-bold text-text-primary text-xs uppercase tracking-widest">Recent Activity</h3>
          <button className="text-[10px] text-brand font-bold uppercase tracking-widest hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-text-secondary border-b border-border-main">
              <tr>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Date</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Type</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Asset</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Amount</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Value</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider">Platform</th>
                <th className="p-4 font-normal text-xs uppercase tracking-wider text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main/50">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-bg-hover/50 transition-colors">
                  <td className="p-4 text-text-secondary text-xs font-mono">{tx.date}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "p-1.5 rounded flex items-center justify-center",
                        tx.type === 'buy' ? "bg-success/10 text-success" :
                        tx.type === 'sell' ? "bg-danger/10 text-danger" :
                        tx.type === 'transfer' ? "bg-blue-500/10 text-blue-500" :
                        "bg-gray-500/10 text-gray-500"
                      )}>
                        {tx.type === 'buy' && <ArrowDownLeft className="w-3 h-3" />}
                        {tx.type === 'sell' && <ArrowUpRight className="w-3 h-3" />}
                        {tx.type === 'transfer' && <Repeat className="w-3 h-3" />}
                        {tx.type === 'deposit' && <Download className="w-3 h-3" />}
                        {tx.type === 'withdrawal' && <Upload className="w-3 h-3" />}
                      </div>
                      <span className="text-xs font-bold uppercase text-text-primary tracking-tight">{tx.type}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                       <img 
                        src={`https://assets.coincap.io/assets/icons/${tx.assetSymbol.toLowerCase()}@2x.png`} 
                        alt={tx.assetSymbol}
                        className="w-4 h-4 rounded-full bg-bg-hover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <span className="font-bold text-text-primary">{tx.assetSymbol}</span>
                    </div>
                  </td>
                  <td className="p-4 text-text-primary font-mono font-bold">
                    {tx.type === 'sell' || tx.type === 'withdrawal' ? '-' : '+'}{tx.amount}
                  </td>
                  <td className="p-4 text-text-secondary font-mono">${tx.valueUsd.toLocaleString()}</td>
                  <td className="p-4">
                    <span className="text-[10px] bg-bg-hover border border-border-main px-2 py-0.5 rounded text-text-secondary uppercase">{tx.platform}</span>
                  </td>
                  <td className="p-4 text-right">
                    <span className={cn(
                      "text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded",
                      tx.status === 'completed' ? "bg-success/10 text-success" :
                      tx.status === 'pending' ? "bg-brand/10 text-brand" :
                      "bg-danger/10 text-danger"
                    )}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
