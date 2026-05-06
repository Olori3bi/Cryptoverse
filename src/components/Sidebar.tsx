import React from 'react';
import { LayoutDashboard, Wallet, ArrowLeftRight, Settings, TrendingUp, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'wallets', label: 'Wallets', icon: Wallet },
  { id: 'transfers', label: 'Transfers', icon: ArrowLeftRight },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:static md:w-64 bg-bg-main text-text-primary flex flex-row md:flex-col md:h-screen border-t md:border-t-0 md:border-r border-border-main">
      <div className="hidden md:p-8 md:flex items-center space-x-3">
        <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-bg-main rounded-full" />
        </div>
        <span className="font-sans font-bold text-xl tracking-tight uppercase">Krypta</span>
      </div>

      <nav className="flex-1 flex md:flex-col flex-row px-2 md:px-4 py-2 md:py-4 justify-around md:justify-start gap-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-3 px-3 py-2 md:rounded-md transition-all duration-200 font-medium flex-1 md:flex-none justify-center md:justify-start",
              activeTab === item.id 
                ? "bg-bg-hover text-white shadow-sm" 
                : "text-text-secondary hover:bg-bg-hover hover:text-white"
            )}
          >
            <item.icon className={cn("w-5 h-5 md:w-4 md:h-4", activeTab === item.id ? "text-brand" : "text-gray-500")} />
            <span className="text-[10px] md:text-sm font-bold uppercase md:capitalize">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="hidden md:block p-4 border-t border-border-main">
        <div className="bg-bg-hover rounded-lg p-3">
          <div className="text-[10px] text-text-secondary uppercase font-bold mb-1 tracking-wider">Pro Account</div>
          <div className="text-xs text-brand flex items-center justify-between">
            <span>Renews in 12 days</span>
            <div className="w-1.5 h-1.5 bg-brand rounded-full pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};
