import { useState } from 'react';
import { 
  Search, 
  FileDown, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  Info
} from 'lucide-react';
import { TradeLog } from '../types';

interface LogsTabProps {
  tradeLogs: TradeLog[];
}

export default function LogsTab({ tradeLogs }: LogsTabProps) {
  const [selectedSymbol, setSelectedSymbol] = useState('All Symbols');
  const [selectedTimeframe, setSelectedTimeframe] = useState<'24h' | '7d' | '30d'>('24h');
  const [searchOrderId, setSearchOrderId] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const ITEMS_PER_PAGE = 6;

  // Filter logs based on symbol, timeframe, and order ID search query
  const filteredLogs = tradeLogs.filter((log) => {
    // Symbol filter
    if (selectedSymbol !== 'All Symbols') {
      const matchSym = log.symbol.replace('/', '').toLowerCase();
      const filterSym = selectedSymbol.replace('/', '').toLowerCase();
      if (!matchSym.includes(filterSym) && !filterSym.includes(matchSym)) {
        return false;
      }
    }

    // Search filter
    if (searchOrderId) {
      const q = searchOrderId.toLowerCase();
      const matchOrderId = log.orderId.toLowerCase().includes(q);
      const matchSym = log.symbol.toLowerCase().includes(q);
      if (!matchOrderId && !matchSym) {
        return false;
      }
    }

    return true;
  });

  // Calculate pagination
  const totalItems = filteredLogs.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1;
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentLogs = filteredLogs.slice(indexOfFirstItem, indexOfLastItem);

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Order ID,Symbol,Type,Lot,Entry Price,Close Price,PnL,Status"]
        .concat(filteredLogs.map(l => `${l.orderId},${l.symbol},${l.type},${l.lot},${l.entryPrice},${l.closePrice},${l.pnl},${l.status}`))
        .join("\n");
        
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Trade_Logs_${selectedSymbol.replace('/', '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Trigger toast notification
    setToastMessage(`Exported ${filteredLogs.length} trades as CSV successfully!`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="space-y-6 relative h-full flex flex-col">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-20 right-6 bg-[#111111] border border-profit/40 p-4 rounded-lg flex items-center gap-3 z-50 text-xs font-sans text-white shadow-2xl animate-fade-in animate-bounce-subtle">
          <div className="w-2 h-2 rounded-full bg-profit animate-ping"></div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Filter panel */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0A0A0A] p-4 border border-border-dim rounded-lg">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-[#888888] font-sans font-bold uppercase tracking-wider">Symbol</label>
            <select 
              value={selectedSymbol}
              onChange={(e) => {
                setSelectedSymbol(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-black border border-border-dim text-white text-xs font-mono px-3 py-1.5 focus:border-white outline-none min-w-[130px] rounded"
            >
              <option value="All Symbols">All Symbols</option>
              <option value="BTC/USDT">BTC/USDT</option>
              <option value="ETH/USDT">ETH/USDT</option>
              <option value="SOL/USDT">SOL/USDT</option>
              <option value="XAU/USD">XAU/USD</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-[#888888] font-sans font-bold uppercase tracking-wider">Timeframe</label>
            <div className="flex gap-1 bg-black p-0.5 border border-border-dim rounded">
              {(['24h', '7d', '30d'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setSelectedTimeframe(tf)}
                  className={`px-3 py-1 text-xs font-mono rounded cursor-pointer transition-all ${
                    selectedTimeframe === tf
                      ? 'bg-[#111111] text-white border border-border-dim/80 font-bold'
                      : 'text-[#888888] hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:flex-initial">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#888888]" size={14} />
            <input 
              type="text" 
              placeholder="Search Order ID..." 
              value={searchOrderId}
              onChange={(e) => {
                setSearchOrderId(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-black border border-border-dim text-white text-xs font-mono pl-8 pr-3 py-1.5 focus:border-white outline-none w-full md:w-56 rounded"
            />
          </div>

          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-1.5 bg-white text-black font-sans font-bold text-xs hover:bg-neutral-200 transition-all active:scale-95 rounded cursor-pointer whitespace-nowrap"
          >
            <FileDown size={14} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Main Table panel */}
      <div className="border border-border-dim rounded-lg overflow-hidden bg-black flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-dim bg-[#0c0c0c] text-[10px] font-sans font-bold text-[#888888] uppercase tracking-wider">
              <th className="px-6 py-4">Order ID</th>
              <th className="px-6 py-4">Symbol</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Lot</th>
              <th className="px-6 py-4 text-right">Entry</th>
              <th className="px-6 py-4 text-right">Close</th>
              <th className="px-6 py-4 text-right">PnL</th>
              <th className="px-6 py-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-dim/30 font-mono text-xs">
            {currentLogs.length > 0 ? (
              currentLogs.map((log) => {
                const isProfit = log.pnl >= 0;
                const isPending = log.status === 'PENDING';
                return (
                  <tr key={log.id} className="hover:bg-[#0A0A0A] hover:shadow-inner transition-all duration-150 group cursor-pointer">
                    <td className="px-6 py-4.5 text-[#888888] font-mono">{log.orderId}</td>
                    <td className="px-6 py-4.5 text-white font-bold tracking-tight">{log.symbol}</td>
                    <td className="px-6 py-4.5">
                      <span className={`text-[10px] font-bold border px-2 py-0.5 rounded ${
                        log.type === 'BUY' 
                          ? 'text-profit border-profit/30 bg-profit/5' 
                          : 'text-loss border-loss/30 bg-loss/5'
                      }`}>
                        {log.type}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-[#c4c7c8]">{log.lot.toFixed(2)}</td>
                    <td className="px-6 py-4.5 text-right text-[#888888]">{log.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    <td className="px-6 py-4.5 text-right text-[#888888]">{log.closePrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    <td className="px-6 py-4.5 text-right">
                      <span className={`font-bold text-sm tabular-nums ${isProfit ? 'text-profit' : 'text-loss'}`}>
                        {isProfit ? '+' : ''}{log.pnl.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`text-[9px] border px-2 py-0.5 rounded-full font-bold ${
                        isPending 
                          ? 'text-profit border-profit/30 bg-profit/5 animate-pulse' 
                          : 'text-[#888888] border-border-dim bg-white/5'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-[#888888] font-sans text-sm">
                  No trade logs found matching current search queries.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      <div className="flex items-center justify-between mt-4">
        <span className="text-[10px] text-[#888888] font-sans font-bold uppercase tracking-wider">
          SHOWING {Math.min(indexOfFirstItem + 1, totalItems)}-{Math.min(indexOfLastItem, totalItems)} OF {totalItems} TRANSACTIONS
        </span>
        
        <div className="flex gap-1.5">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            className="w-8 h-8 flex items-center justify-center border border-border-dim text-[#888888] hover:border-white hover:text-white rounded transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronLeft size={14} />
          </button>
          
          {Array.from({ length: totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            return (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`w-8 h-8 flex items-center justify-center border rounded font-mono text-xs cursor-pointer transition-all ${
                  currentPage === pageNum
                    ? 'border-white text-white bg-[#111111] font-bold'
                    : 'border-border-dim text-[#888888] hover:border-border-dim-hover hover:text-white'
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            className="w-8 h-8 flex items-center justify-center border border-border-dim text-[#888888] hover:border-white hover:text-white rounded transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Stats Overlay footer panel matching the layout */}
      <div className="mt-8 bg-[#0A0A0A] border border-border-dim p-4 rounded-xl flex flex-wrap items-center justify-end gap-6 sm:gap-8 shadow-2xl w-fit ml-auto">
        <div className="flex flex-col">
          <span className="text-[9px] text-[#888888] uppercase tracking-wider font-sans font-bold">Daily PnL</span>
          <span className="font-mono text-sm text-profit font-bold tabular-nums">+$1,452.12</span>
        </div>
        <div className="h-6 w-[1px] bg-border-dim hidden sm:block"></div>
        <div className="flex flex-col">
          <span className="text-[9px] text-[#888888] uppercase tracking-wider font-sans font-bold">Win Rate</span>
          <span className="font-mono text-sm text-white font-bold tabular-nums">68.4%</span>
        </div>
        <div className="h-6 w-[1px] bg-border-dim hidden sm:block"></div>
        <div className="flex flex-col">
          <span className="text-[9px] text-[#888888] uppercase tracking-wider font-sans font-bold">Open Equity</span>
          <span className="font-mono text-sm text-warning font-bold tabular-nums">$42,910.12</span>
        </div>
      </div>
    </div>
  );
}
