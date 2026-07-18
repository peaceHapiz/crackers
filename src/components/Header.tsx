import { Bell, Activity, Play, Pause, RefreshCw } from 'lucide-react';
import { MarketPrice } from '../types';

interface HeaderProps {
  activeTab: string;
  isSimulating: boolean;
  setIsSimulating: (sim: boolean) => void;
  marketPrices: MarketPrice[];
  totalEquity: number;
  floatingPnl: number;
}

export default function Header({ 
  activeTab, 
  isSimulating, 
  setIsSimulating, 
  marketPrices,
  totalEquity,
  floatingPnl
}: HeaderProps) {
  
  const getTabBreadcrumb = () => {
    switch (activeTab) {
      case 'overview':
        return { parent: 'DASHBOARD', active: 'OVERVIEW' };
      case 'accounts':
        return { parent: 'TERMINAL', active: 'ACCOUNTS' };
      case 'analytics':
        return { parent: 'ANALYTICS', active: 'SUMMARY' };
      case 'logs':
        return { parent: 'TRADE LOGS', active: 'LIVE HISTORY' };
      case 'alerts':
        return { parent: 'ALERTS', active: 'CONFIG' };
      case 'settings':
        return { parent: 'SYSTEM', active: 'SETTINGS' };
      default:
        return { parent: 'DASHBOARD', active: 'OVERVIEW' };
    }
  };

  const breadcrumbs = getTabBreadcrumb();

  return (
    <header className="flex justify-between items-center w-full px-8 h-16 ml-64 docked top-0 sticky border-b border-border-dim bg-black/80 backdrop-blur-md z-40">
      <div className="flex items-center gap-2 font-sans text-xs">
        <span className="text-[#888888] font-medium tracking-wider">{breadcrumbs.parent} /</span>
        <span className="text-white font-bold tracking-wider">{breadcrumbs.active}</span>
      </div>

      <div className="flex items-center gap-6">
        {/* Market prices scrolling mini ticker inside Header */}
        <div className="hidden lg:flex items-center gap-4 text-xs font-mono border-r border-border-dim pr-6 max-w-sm overflow-hidden whitespace-nowrap">
          {marketPrices.slice(0, 3).map((item) => {
            const isProfit = item.change >= 0;
            return (
              <div key={item.symbol} className="flex items-center gap-1.5">
                <span className="text-[#888888]">{item.symbol}</span>
                <span className={isProfit ? 'text-profit font-medium' : 'text-loss font-medium'}>
                  {item.price.toLocaleString(undefined, { minimumFractionDigits: item.symbol.includes('USD') && !item.symbol.includes('BTC') ? 4 : 2 })}
                </span>
              </div>
            );
          })}
        </div>

        {/* Live Simulation Indicator & Toggles */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsSimulating(!isSimulating)}
            className={`flex items-center gap-2 px-3 py-1 rounded border transition-all text-xs font-mono active:scale-95 ${
              isSimulating 
                ? 'bg-profit/10 border-profit/30 text-profit' 
                : 'bg-warning/10 border-warning/30 text-warning'
            }`}
            title={isSimulating ? "Click to Pause Simulator" : "Click to Resume Simulator"}
          >
            <span className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-profit animate-pulse' : 'bg-warning'}`}></span>
            <span>{isSimulating ? 'SIMULATOR LIVE' : 'SIMULATOR PAUSED'}</span>
            {isSimulating ? <Pause size={12} /> : <Play size={12} />}
          </button>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-4 text-[#888888]">
          <div className="flex items-center gap-2 bg-[#0A0A0A] border border-border-dim rounded px-3 py-1 font-mono text-xs">
            <span className="text-[#888888]">FLOAT:</span>
            <span className={floatingPnl >= 0 ? 'text-profit font-bold' : 'text-loss font-bold'}>
              {floatingPnl >= 0 ? '+' : ''}${floatingPnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
