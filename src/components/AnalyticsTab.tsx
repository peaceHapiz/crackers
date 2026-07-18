import { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Percent, 
  Flame, 
  Award, 
  HelpCircle,
  BarChart,
  PieChart,
  ArrowUpRight,
  Info
} from 'lucide-react';
import { ASSET_PERFORMANCE } from '../data/mockData';

export default function AnalyticsTab() {
  const [activeSubTab, setActiveSubTab] = useState<'summary' | 'performance' | 'risk'>('summary');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  // Daily PnL simulated bar values
  const dailyPnLData = [
    { day: 'Day 1', pnl: -150, height: 20, isProfit: false },
    { day: 'Day 2', pnl: 450, height: 45, isProfit: true },
    { day: 'Day 3', pnl: 600, height: 60, isProfit: true },
    { day: 'Day 4', pnl: -300, height: 30, isProfit: false },
    { day: 'Day 5', pnl: 800, height: 80, isProfit: true },
    { day: 'Day 6', pnl: 950, height: 95, isProfit: true },
    { day: 'Day 7', pnl: -100, height: 10, isProfit: false },
    { day: 'Day 8', pnl: -250, height: 25, isProfit: false },
    { day: 'Day 9', pnl: 550, height: 55, isProfit: true },
    { day: 'Day 10', pnl: 700, height: 70, isProfit: true },
    { day: 'Day 11', pnl: 400, height: 40, isProfit: true },
    { day: 'Day 12', pnl: -150, height: 15, isProfit: false },
    { day: 'Day 13', pnl: 650, height: 65, isProfit: true },
    { day: 'Day 14', pnl: 850, height: 85, isProfit: true },
    { day: 'Day 15', pnl: 900, height: 90, isProfit: true },
    { day: 'Day 16', pnl: -350, height: 35, isProfit: false },
    { day: 'Day 17', pnl: 500, height: 50, isProfit: true },
    { day: 'Day 18', pnl: 750, height: 75, isProfit: true },
    { day: 'Day 19', pnl: 1000, height: 100, isProfit: true, highlight: true },
    { day: 'Day 20', pnl: -120, height: 12, isProfit: false },
    { day: 'Day 21', pnl: 480, height: 48, isProfit: true },
    { day: 'Day 22', pnl: 620, height: 62, isProfit: true },
    { day: 'Day 23', pnl: -280, height: 28, isProfit: false },
    { day: 'Day 24', pnl: 820, height: 82, isProfit: true }
  ];

  // Custom data display based on sub-tab
  const getSubTabStats = () => {
    switch (activeSubTab) {
      case 'performance':
        return {
          profitFactor: '3.12',
          sharpeRatio: '3.45',
          avgRR: '1:3.5',
          expectancy: '+$182.40',
          pfProgress: '78%'
        };
      case 'risk':
        return {
          profitFactor: '2.10',
          sharpeRatio: '2.80',
          avgRR: '1:2.8',
          expectancy: '+$92.00',
          pfProgress: '55%'
        };
      case 'summary':
      default:
        return {
          profitFactor: '2.84',
          sharpeRatio: '3.12',
          avgRR: '1:3.2',
          expectancy: '+$142.50',
          pfProgress: '72%'
        };
    }
  };

  const stats = getSubTabStats();

  return (
    <div className="space-y-6">
      {/* Sub Navigation header */}
      <div className="flex border-b border-border-dim pb-3 mb-6 gap-6 text-sm">
        <button
          onClick={() => setActiveSubTab('summary')}
          className={`pb-1 transition-all cursor-pointer ${
            activeSubTab === 'summary' 
              ? 'text-white font-bold border-b-2 border-white' 
              : 'text-[#888888] hover:text-white'
          }`}
        >
          Summary
        </button>
        <button
          onClick={() => setActiveSubTab('performance')}
          className={`pb-1 transition-all cursor-pointer ${
            activeSubTab === 'performance' 
              ? 'text-white font-bold border-b-2 border-white' 
              : 'text-[#888888] hover:text-white'
          }`}
        >
          Performance
        </button>
        <button
          onClick={() => setActiveSubTab('risk')}
          className={`pb-1 transition-all cursor-pointer ${
            activeSubTab === 'risk' 
              ? 'text-white font-bold border-b-2 border-white' 
              : 'text-[#888888] hover:text-white'
          }`}
        >
          Risk Metrics
        </button>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Stat 1: Profit Factor */}
        <div className="bg-[#0A0A0A] border border-border-dim p-6 rounded-lg transition-colors hover:border-border-dim-hover">
          <p className="text-[#888888] font-sans text-xs font-medium uppercase tracking-wider mb-2">Profit Factor</p>
          <p className="font-mono text-2xl text-white font-medium tabular-nums">{stats.profitFactor}</p>
          <div className="mt-4 w-full bg-[#111111] h-1 rounded-full overflow-hidden">
            <div className="bg-white h-full" style={{ width: stats.pfProgress }}></div>
          </div>
        </div>

        {/* Stat 2: Sharpe Ratio */}
        <div className="bg-[#0A0A0A] border border-border-dim p-6 rounded-lg transition-colors hover:border-border-dim-hover">
          <p className="text-[#888888] font-sans text-xs font-medium uppercase tracking-wider mb-2">Sharpe Ratio</p>
          <p className="font-mono text-2xl text-white font-medium tabular-nums">{stats.sharpeRatio}</p>
          <p className="text-[10px] text-profit mt-1 uppercase font-bold font-mono tracking-wider">+0.4 FROM LAST MONTH</p>
        </div>

        {/* Stat 3: Avg RR */}
        <div className="bg-[#0A0A0A] border border-border-dim p-6 rounded-lg transition-colors hover:border-border-dim-hover">
          <p className="text-[#888888] font-sans text-xs font-medium uppercase tracking-wider mb-2">Avg RR</p>
          <p className="font-mono text-2xl text-white font-medium tabular-nums">{stats.avgRR}</p>
          <p className="text-[10px] text-[#888888] mt-1 uppercase font-mono">Target: 1:3.0</p>
        </div>

        {/* Stat 4: Expectancy */}
        <div className="bg-[#0A0A0A] border border-border-dim p-6 rounded-lg transition-colors hover:border-border-dim-hover">
          <p className="text-[#888888] font-sans text-xs font-medium uppercase tracking-wider mb-2">Expectancy</p>
          <p className="font-mono text-2xl text-profit font-medium tabular-nums">{stats.expectancy}</p>
          <p className="text-[10px] text-[#888888] mt-1 uppercase font-mono">Per Trade Average</p>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Daily PnL Distribution Chart */}
        <div className="lg:col-span-8 bg-[#0A0A0A] border border-border-dim rounded-lg flex flex-col h-[380px]">
          <div className="p-4 border-b border-border-dim flex justify-between items-center">
            <h3 className="text-sm font-sans font-bold text-white uppercase tracking-wider">Daily PnL Distribution</h3>
            <span className="text-[10px] font-mono bg-[#111111] px-2.5 py-1 rounded border border-border-dim text-[#888888]">
              Last 24 Trading Days
            </span>
          </div>

          <div className="flex-grow p-6 flex items-end gap-[3px] overflow-hidden relative">
            {/* Render bars dynamically */}
            {dailyPnLData.map((bar, idx) => {
              const isHovered = hoveredBarIndex === idx;
              return (
                <div 
                  key={idx}
                  onMouseEnter={() => setHoveredBarIndex(idx)}
                  onMouseLeave={() => setHoveredBarIndex(null)}
                  className={`flex-1 rounded-t-sm relative transition-all duration-200 cursor-pointer ${
                    bar.highlight 
                      ? 'bg-white shadow-lg z-10' 
                      : bar.isProfit 
                        ? isHovered ? 'bg-profit' : 'bg-profit/30' 
                        : isHovered ? 'bg-loss' : 'bg-loss/30'
                  }`}
                  style={{ height: `${bar.height}%` }}
                >
                  {/* Floating tooltip on hover */}
                  {isHovered && (
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-[#111111] border border-border-dim p-2 rounded shadow-2xl z-20 pointer-events-none whitespace-nowrap text-center">
                      <p className="font-mono text-[10px] text-[#888888] uppercase">{bar.day}</p>
                      <p className={`font-mono text-[11px] font-bold ${bar.isProfit ? 'text-profit' : 'text-loss'}`}>
                        {bar.isProfit ? '+' : ''}${bar.pnl.toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Win Rate Donut Chart */}
        <div className="lg:col-span-4 bg-[#0A0A0A] border border-border-dim rounded-lg flex flex-col h-[380px]">
          <div className="p-4 border-b border-border-dim">
            <h3 className="text-sm font-sans font-bold text-center text-white uppercase tracking-wider">Win Rate</h3>
          </div>
          
          <div className="flex-grow flex flex-col items-center justify-center p-6 relative">
            {/* SVG circular donut chart */}
            <div className="relative w-44 h-44">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 192 192">
                {/* Background Ring - represents Losses */}
                <circle 
                  cx="96" 
                  cy="96" 
                  r="78" 
                  fill="transparent" 
                  stroke="#EE0000" 
                  strokeWidth="11" 
                  strokeOpacity="0.2"
                />
                {/* Foreground Ring - represents Wins (70%) */}
                <circle 
                  cx="96" 
                  cy="96" 
                  r="78" 
                  fill="transparent" 
                  stroke="#0CCE6B" 
                  strokeWidth="11" 
                  strokeDasharray="490.0" 
                  strokeDashoffset="147.0" // Dashoffset for 70% of 490 = 147
                  strokeLinecap="round"
                />
              </svg>
              {/* Center text overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-mono text-3xl font-bold text-white tabular-nums">70%</span>
                <span className="font-sans text-[10px] text-[#888888] uppercase tracking-widest mt-1">Efficiency</span>
              </div>
            </div>

            {/* Wins vs Losses legend badges */}
            <div className="mt-6 grid grid-cols-2 gap-4 w-full">
              <div className="text-center border-r border-border-dim">
                <span className="block font-mono text-lg font-bold text-profit tabular-nums">142</span>
                <span className="text-[10px] text-[#888888] font-sans uppercase">Wins</span>
              </div>
              <div className="text-center">
                <span className="block font-mono text-lg font-bold text-loss tabular-nums">61</span>
                <span className="text-[10px] text-[#888888] font-sans uppercase">Losses</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Relative Drawdown Section */}
      <div className="bg-[#0A0A0A] border border-border-dim rounded-lg flex flex-col h-[280px]">
        <div className="p-4 border-b border-border-dim flex justify-between items-center">
          <h3 className="text-sm font-sans font-bold text-white uppercase tracking-wider">Relative Drawdown</h3>
          <span className="text-[11px] font-mono text-loss font-bold tracking-wider">
            MAX PEAK DRAWDOWN: -4.2%
          </span>
        </div>
        
        <div className="flex-grow relative bg-[#060606] overflow-hidden">
          {/* Drawdown line and fill SVG */}
          <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 100">
            {/* Drawdown fill path */}
            <path 
              d="M0,0 L100,0 L150,20 L200,5 L250,45 L300,10 L400,60 L500,20 L600,80 L700,30 L800,55 L900,15 L1000,5 L1000,0 L0,0 Z" 
              fill="rgba(238, 0, 0, 0.08)"
            ></path>
            {/* Drawdown border stroke path */}
            <path 
              d="M0,0 L100,0 L150,20 L200,5 L250,45 L300,10 L400,60 L500,20 L600,80 L700,30 L800,55 L900,15 L1000,5" 
              fill="none" 
              stroke="#EE0000" 
              strokeWidth="1.5"
            ></path>
          </svg>

          {/* Grid division indicators */}
          <div className="absolute inset-0 flex flex-col pointer-events-none p-4 justify-between opacity-15">
            <div className="h-[1px] w-full bg-white"></div>
            <div className="h-[1px] w-full bg-white"></div>
            <div className="h-[1px] w-full bg-white"></div>
            <div className="h-[1px] w-full bg-white"></div>
          </div>
        </div>
      </div>

      {/* Data Table section: Recent Asset Performance */}
      <div className="bg-[#0A0A0A] border border-border-dim rounded-lg overflow-hidden">
        <div className="p-5 border-b border-border-dim bg-[#0c0c0c]">
          <h3 className="text-sm font-sans font-bold text-white uppercase tracking-wider">Recent Asset Performance</h3>
        </div>
        
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black text-[10px] font-sans font-bold text-[#888888] uppercase tracking-wider border-b border-border-dim">
              <th className="px-6 py-4">Instrument</th>
              <th className="px-6 py-4">Total PnL</th>
              <th className="px-6 py-4">Trades Count</th>
              <th className="px-6 py-4">Win Rate %</th>
              <th className="px-6 py-4 text-right">Trading Volume</th>
            </tr>
          </thead>
          <tbody className="font-mono text-xs text-[#c4c7c8] divide-y divide-border-dim/30">
            {ASSET_PERFORMANCE.map((item, idx) => {
              const isProfit = item.pnl >= 0;
              return (
                <tr key={idx} className="hover:bg-[#111111] transition-colors">
                  <td className="px-6 py-4 font-bold text-white">{item.symbol}</td>
                  <td className={`px-6 py-4 font-bold tabular-nums ${isProfit ? 'text-profit' : 'text-loss'}`}>
                    {isProfit ? '+' : ''}${item.pnl.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4">{item.trades}</td>
                  <td className="px-6 py-4 font-medium text-white">{item.winRate.toFixed(1)}%</td>
                  <td className="px-6 py-4 text-right text-[#888888]">{item.volume}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
