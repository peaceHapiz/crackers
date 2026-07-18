import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Shield, 
  Plus, 
  Search, 
  Coins, 
  Activity, 
  DollarSign, 
  Percent,
  Play,
  Pause,
  AlertCircle
} from 'lucide-react';
import { TradeLog, ManagedAccount } from '../types';

interface OverviewTabProps {
  equity: number;
  balance: number;
  floatingPnl: number;
  margin: number;
  managedAccounts: ManagedAccount[];
  recentTrades: TradeLog[];
  onAddAccount: () => void;
  onAddTrade: (trade: Omit<TradeLog, 'id'>) => void;
  toggleAccountStatus: (id: string) => void;
}

export default function OverviewTab({
  equity,
  balance,
  floatingPnl,
  margin,
  managedAccounts,
  recentTrades,
  onAddAccount,
  onAddTrade,
  toggleAccountStatus
}: OverviewTabProps) {
  const [chartTimeframe, setChartTimeframe] = useState<'1D' | '7D' | '1M'>('7D');
  const [tradeFilter, setTradeFilter] = useState('');
  const [showAddTradeModal, setShowAddTradeModal] = useState(false);

  // New manual trade form state
  const [newTradeSymbol, setNewTradeSymbol] = useState('XAUUSD');
  const [newTradeType, setNewTradeType] = useState<'BUY' | 'SELL'>('BUY');
  const [newTradeLot, setNewTradeLot] = useState(0.50);
  const [newTradeEntry, setNewTradeEntry] = useState(2345.00);
  const [newTradeClose, setNewTradeClose] = useState(2350.00);

  // Filter recent trades based on search term
  const filteredTrades = recentTrades.filter(trade => 
    trade.symbol.toLowerCase().includes(tradeFilter.toLowerCase())
  );

  // Dynamic SVG path depending on chart timeframe
  const getChartPaths = () => {
    switch (chartTimeframe) {
      case '1D':
        return {
          area: "M0 160 Q 150 140, 300 170 T 450 120 T 600 130 T 800 80 L 800 200 L 0 200 Z",
          line: "M0 160 Q 150 140, 300 170 T 450 120 T 600 130 T 800 80",
          labels: ["00:00", "06:00", "12:00", "18:00", "NOW"],
          nodes: [
            { cx: 300, cy: 170, val: "$10,340" },
            { cx: 450, cy: 120, val: "$10,480" },
            { cx: 800, cy: 80, val: `$${equity.toLocaleString(undefined, { maximumFractionDigits: 0 })}` }
          ]
        };
      case '1M':
        return {
          area: "M0 170 Q 120 180, 240 140 T 400 90 T 560 110 T 800 30 L 800 200 L 0 200 Z",
          line: "M0 170 Q 120 180, 240 140 T 400 90 T 560 110 T 800 30",
          labels: ["30D AGO", "20D AGO", "10D AGO", "5D AGO", "TODAY"],
          nodes: [
            { cx: 240, cy: 140, val: "$9,950" },
            { cx: 400, cy: 90, val: "$10,210" },
            { cx: 800, cy: 30, val: `$${equity.toLocaleString(undefined, { maximumFractionDigits: 0 })}` }
          ]
        };
      case '7D':
      default:
        return {
          area: "M0 150 Q 100 120, 200 140 T 400 60 T 600 90 T 800 40 L 800 200 L 0 200 Z",
          line: "M0 150 Q 100 120, 200 140 T 400 60 T 600 90 T 800 40",
          labels: ["MAY 14", "MAY 16", "MAY 18", "MAY 20", "TODAY"],
          nodes: [
            { cx: 200, cy: 140, val: "$10,120" },
            { cx: 400, cy: 60, val: "$10,570" },
            { cx: 800, cy: 40, val: `$${equity.toLocaleString(undefined, { maximumFractionDigits: 0 })}` }
          ]
        };
    }
  };

  const chartData = getChartPaths();

  const handleCreateTrade = (e: React.FormEvent) => {
    e.preventDefault();
    const pnlMultiplier = newTradeType === 'BUY' ? 1 : -1;
    const computedPnl = (newTradeClose - newTradeEntry) * newTradeLot * 100 * pnlMultiplier; // standard commodities/currency scale

    onAddTrade({
      orderId: `#TR-${Math.floor(10000 + Math.random() * 90000)}`,
      timestamp: new Date().toISOString(),
      symbol: newTradeSymbol.toUpperCase(),
      type: newTradeType,
      lot: newTradeLot,
      entryPrice: newTradeEntry,
      closePrice: newTradeClose,
      pnl: parseFloat(computedPnl.toFixed(2)),
      status: 'CLOSED'
    });

    setShowAddTradeModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Card 1: Equity */}
        <div className="p-6 bg-[#0A0A0A] border border-border-dim rounded-lg flex flex-col gap-1.5 hover:bg-[#111111] hover:border-border-dim-hover transition-all duration-150">
          <div className="flex items-center gap-2 text-xs font-sans text-[#888888] font-medium uppercase tracking-wider">
            <Coins size={14} className="text-[#888888]" />
            <span>EQUITY</span>
          </div>
          <h2 className="text-2xl font-mono text-white font-medium tabular-nums">
            ${equity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
          <div className="flex items-center gap-1 text-profit text-xs font-mono">
            <TrendingUp size={12} />
            <span>+5.7% total</span>
          </div>
        </div>

        {/* Card 2: Balance */}
        <div className="p-6 bg-[#0A0A0A] border border-border-dim rounded-lg flex flex-col gap-1.5 hover:bg-[#111111] hover:border-border-dim-hover transition-all duration-150">
          <div className="flex items-center gap-2 text-xs font-sans text-[#888888] font-medium uppercase tracking-wider">
            <DollarSign size={14} className="text-[#888888]" />
            <span>BALANCE</span>
          </div>
          <h2 className="text-2xl font-mono text-white font-medium tabular-nums">
            ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
          <span className="text-[#888888] text-xs font-mono">Static Capital</span>
        </div>

        {/* Card 3: Floating PnL */}
        <div className="p-6 bg-[#0A0A0A] border border-border-dim rounded-lg flex flex-col gap-1.5 hover:bg-[#111111] hover:border-border-dim-hover transition-all duration-150">
          <div className="flex items-center gap-2 text-xs font-sans text-[#888888] font-medium uppercase tracking-wider">
            <Activity size={14} className="text-[#888888]" />
            <span>FLOATING</span>
          </div>
          <h2 className={`text-2xl font-mono font-medium tabular-nums ${floatingPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
            {floatingPnl >= 0 ? '+' : ''}${floatingPnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
          <div className="h-1 w-full bg-[#1c1b1b] rounded-full mt-2 overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${floatingPnl >= 0 ? 'bg-profit' : 'bg-loss'}`}
              style={{ width: `${Math.min(100, Math.max(10, 50 + (floatingPnl / 10)))}%` }}
            ></div>
          </div>
        </div>

        {/* Card 4: Margin */}
        <div className="p-6 bg-[#0A0A0A] border border-border-dim rounded-lg flex flex-col gap-1.5 hover:bg-[#111111] hover:border-border-dim-hover transition-all duration-150">
          <div className="flex items-center gap-2 text-xs font-sans text-[#888888] font-medium uppercase tracking-wider">
            <Percent size={14} className="text-[#888888]" />
            <span>MARGIN</span>
          </div>
          <h2 className="text-2xl font-mono text-white font-medium tabular-nums">
            {margin.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
          </h2>
          <div className="flex items-center gap-1.5 text-xs font-mono text-[#888888]">
            <Shield size={12} className="text-warning fill-warning/10" />
            <span>Stable Level</span>
          </div>
        </div>
      </div>

      {/* Charts & Side Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Equity Curve Card (SVG based) */}
        <div className="lg:col-span-8 bg-[#0A0A0A] border border-border-dim rounded-lg p-6 flex flex-col relative overflow-hidden group">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-sans font-bold text-white">Equity Curve</h3>
              <p className="text-xs font-sans text-[#888888] mt-0.5">Performance history timeline</p>
            </div>
            <div className="flex gap-1.5">
              {(['1D', '7D', '1M'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setChartTimeframe(tf)}
                  className={`px-3 py-1 text-xs font-mono rounded border transition-all cursor-pointer ${
                    chartTimeframe === tf
                      ? 'bg-[#111111] border-white text-white font-bold'
                      : 'border-border-dim text-[#888888] hover:border-border-dim-hover hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* SVG Chart Area */}
          <div className="h-[240px] w-full flex items-end relative mt-2">
            {/* Horizontal Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between opacity-5 pointer-events-none">
              <div className="border-t border-white w-full"></div>
              <div className="border-t border-white w-full"></div>
              <div className="border-t border-white w-full"></div>
              <div className="border-t border-white w-full"></div>
            </div>

            {/* Render dynamic SVG paths */}
            <svg className="absolute bottom-0 left-0 w-full h-[85%] overflow-visible" viewBox="0 0 800 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="white" stopOpacity="0.12"></stop>
                  <stop offset="100%" stopColor="white" stopOpacity="0"></stop>
                </linearGradient>
              </defs>
              
              {/* Fill Area under the curve */}
              <path d={chartData.area} fill="url(#chartGradient)" className="transition-all duration-300"></path>
              
              {/* Stroke line */}
              <path d={chartData.line} fill="none" stroke="white" strokeWidth="2" className="transition-all duration-300"></path>
              
              {/* Interactive Circles / Nodes */}
              {chartData.nodes.map((node, i) => (
                <g key={i} className="group/node">
                  <circle 
                    cx={node.cx} 
                    cy={node.cy} 
                    r="4" 
                    fill="black" 
                    stroke="white" 
                    strokeWidth="2" 
                    className="cursor-pointer hover:r-6 hover:fill-white transition-all duration-150"
                  />
                  {/* Tooltip on Node Hover */}
                  <g className="opacity-0 group-hover/node:opacity-100 transition-opacity duration-150">
                    <rect x={node.cx - 35} y={node.cy - 30} width="70" height="20" rx="3" fill="#111111" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                    <text x={node.cx} y={node.cy - 16} fill="white" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                      {node.val}
                    </text>
                  </g>
                </g>
              ))}
            </svg>

            {/* X-Axis labels */}
            <div className="absolute bottom-0 left-0 w-full flex justify-between pt-4 font-mono text-[10px] text-[#888888]">
              {chartData.labels.map((lbl, idx) => (
                <span key={idx}>{lbl}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Side Accounts Widgets column */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-sans font-bold text-white tracking-tight uppercase">Managed Accounts</h3>
            <button 
              onClick={onAddAccount}
              className="p-1 rounded border border-border-dim hover:border-white hover:bg-[#111111] transition-all duration-150 active:scale-90"
              title="Add New Account"
            >
              <Plus size={16} className="text-white" />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {managedAccounts.slice(0, 3).map((acc) => {
              const isRunning = acc.status === 'RUNNING' || acc.status === 'CONNECTED';
              return (
                <div 
                  key={acc.id} 
                  onClick={() => toggleAccountStatus(acc.id)}
                  className="bg-[#0A0A0A] border border-border-dim rounded-lg p-5 hover:bg-[#111111] hover:border-border-dim-hover cursor-pointer transition-all active:scale-[0.99] duration-150 group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-[#111111] border border-border-dim flex items-center justify-center group-hover:border-white/30 transition-colors">
                        <Coins size={18} className="text-white" />
                      </div>
                      <div>
                        <p className="font-sans text-sm font-bold text-white group-hover:text-white transition-colors">{acc.name}</p>
                        <p className="font-mono text-[10px] text-[#888888] mt-0.5">ID: {acc.accountId}</p>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold flex items-center gap-1.5 ${
                      isRunning 
                        ? 'bg-profit/10 text-profit border border-profit/20' 
                        : 'bg-white/5 text-[#888888] border border-border-dim'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-profit animate-pulse' : 'bg-[#666666]'}`}></span>
                      <span>{acc.status}</span>
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="font-mono">
                      <p className="text-[9px] text-[#888888] uppercase tracking-wider">Equity Value</p>
                      <p className="text-white font-medium text-sm mt-0.5">${acc.equity.toLocaleString()}</p>
                    </div>
                    <div className="font-mono text-right">
                      <p className="text-[9px] text-[#888888] uppercase tracking-wider">
                        {acc.dayPnl !== undefined ? 'Day PnL' : 'Last Session'}
                      </p>
                      <p className={`font-medium text-sm mt-0.5 ${
                        (acc.dayPnl || acc.lastSession || 0) >= 0 ? 'text-profit' : 'text-loss'
                      }`}>
                        {(acc.dayPnl || acc.lastSession || 0) >= 0 ? '+' : ''}
                        ${(acc.dayPnl || acc.lastSession || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Trades Table Panel */}
      <div className="bg-[#0A0A0A] border border-border-dim rounded-lg overflow-hidden">
        <div className="p-6 border-b border-border-dim flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-sans font-bold text-white">Recent Trades</h3>
            <p className="text-xs font-sans text-[#888888] mt-0.5">Executed orders list</p>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888888]" size={14} />
              <input 
                type="text" 
                placeholder="Filter symbol..." 
                value={tradeFilter}
                onChange={(e) => setTradeFilter(e.target.value)}
                className="bg-[#111111] border border-border-dim rounded pl-9 pr-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-white w-full sm:w-48 transition-all"
              />
            </div>
            
            <button 
              onClick={() => setShowAddTradeModal(true)}
              className="bg-white text-black px-3.5 py-1.5 rounded text-xs font-sans font-bold hover:bg-neutral-200 transition-all active:scale-95 flex items-center gap-1 cursor-pointer"
            >
              <Plus size={14} />
              <span>Simulate Trade</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border-dim bg-[#0c0c0c] text-[10px] font-sans font-bold text-[#888888] uppercase tracking-wider">
                <th className="px-6 py-4">Symbol</th>
                <th className="px-6 py-4 text-center">Direction</th>
                <th className="px-6 py-4 text-center">Lot Size</th>
                <th className="px-6 py-4 text-center">Entry Price</th>
                <th className="px-6 py-4 text-center">Exit Price</th>
                <th className="px-6 py-4 text-right">PnL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-dim/50 font-mono text-xs">
              {filteredTrades.length > 0 ? (
                filteredTrades.map((trade) => {
                  const isProfit = trade.pnl >= 0;
                  return (
                    <tr key={trade.id} className="hover:bg-[#111111] transition-all duration-150 group cursor-pointer">
                      <td className="px-6 py-4.5 font-bold text-white">{trade.symbol}</td>
                      <td className="px-6 py-4.5 text-center">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          trade.type === 'BUY' 
                            ? 'bg-profit/10 text-profit border border-profit/20' 
                            : 'bg-loss/10 text-loss border border-loss/20'
                        }`}>
                          {trade.type}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 text-center text-[#c4c7c8]">{trade.lot.toFixed(2)}</td>
                      <td className="px-6 py-4.5 text-center text-[#c4c7c8]">
                        {trade.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4.5 text-center text-[#c4c7c8]">
                        {trade.closePrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className={`px-6 py-4.5 text-right font-bold tabular-nums ${isProfit ? 'text-profit' : 'text-loss'}`}>
                        {isProfit ? '+' : ''}${trade.pnl.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#888888] font-sans text-sm">
                    No trades match filter "{tradeFilter}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Simulation Trade Dialog */}
      {showAddTradeModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0A0A0A] border border-border-dim rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-border-dim flex justify-between items-center">
              <h3 className="text-white font-sans font-bold text-base">Simulate Custom Trade Execution</h3>
              <button 
                onClick={() => setShowAddTradeModal(false)}
                className="text-[#888888] hover:text-white transition-colors"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleCreateTrade} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#888888] uppercase tracking-wider mb-1.5 font-sans font-medium">Symbol</label>
                  <select 
                    value={newTradeSymbol} 
                    onChange={(e) => setNewTradeSymbol(e.target.value)}
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  >
                    <option value="XAUUSD">XAUUSD (Gold)</option>
                    <option value="EURUSD">EURUSD</option>
                    <option value="BTCUSD">BTCUSD</option>
                    <option value="GBPUSD">GBPUSD</option>
                    <option value="USDJPY">USDJPY</option>
                    <option value="SOLUSD">SOLUSD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#888888] uppercase tracking-wider mb-1.5 font-sans font-medium">Direction</label>
                  <div className="grid grid-cols-2 gap-1.5 bg-[#111111] p-1 border border-border-dim rounded">
                    <button
                      type="button"
                      onClick={() => setNewTradeType('BUY')}
                      className={`py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
                        newTradeType === 'BUY' 
                          ? 'bg-profit/10 text-profit border border-profit/30' 
                          : 'text-[#888888] hover:text-white'
                      }`}
                    >
                      BUY
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewTradeType('SELL')}
                      className={`py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
                        newTradeType === 'SELL' 
                          ? 'bg-loss/10 text-loss border border-loss/30' 
                          : 'text-[#888888] hover:text-white'
                      }`}
                    >
                      SELL
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#888888] uppercase tracking-wider mb-1.5 font-sans font-medium">Lot Size</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0.01" 
                    max="100.0"
                    value={newTradeLot}
                    onChange={(e) => setNewTradeLot(parseFloat(e.target.value) || 0.1)}
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#888888] uppercase tracking-wider mb-1.5 font-sans font-medium">Entry Price</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={newTradeEntry}
                    onChange={(e) => setNewTradeEntry(parseFloat(e.target.value) || 1.0)}
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#888888] uppercase tracking-wider mb-1.5 font-sans font-medium">Exit Price</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={newTradeClose}
                    onChange={(e) => setNewTradeClose(parseFloat(e.target.value) || 1.0)}
                    className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                  />
                </div>
              </div>

              <div className="bg-[#111111] border border-border-dim p-4 rounded text-xs text-[#888888] space-y-1.5">
                <div className="flex justify-between">
                  <span>Gross Contract Size:</span>
                  <span className="text-white font-mono">{newTradeLot} lots</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Estimated simulated PnL:</span>
                  {(() => {
                    const mult = newTradeType === 'BUY' ? 1 : -1;
                    const computed = (newTradeClose - newTradeEntry) * newTradeLot * 100 * mult;
                    return (
                      <span className={computed >= 0 ? 'text-profit font-mono' : 'text-loss font-mono'}>
                        {computed >= 0 ? '+' : ''}${computed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    );
                  })()}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-dim">
                <button
                  type="button"
                  onClick={() => setShowAddTradeModal(false)}
                  className="px-4 py-2 bg-transparent text-[#888888] border border-border-dim hover:text-white rounded text-xs font-sans font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-white text-black hover:bg-neutral-200 rounded text-xs font-sans font-bold transition-all active:scale-95"
                >
                  Execute Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
