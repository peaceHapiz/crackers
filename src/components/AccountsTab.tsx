import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  ShieldCheck, 
  MoreVertical, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  LogIn,
  Link2
} from 'lucide-react';
import { ManagedAccount, ConnectionLog } from '../types';

interface AccountsTabProps {
  managedAccounts: ManagedAccount[];
  connectionLogs: ConnectionLog[];
  onAddAccount: () => void;
  onLinkAccount: (acc: Omit<ManagedAccount, 'id'>) => void;
  onToggleStatus: (id: string) => void;
  onRetryConnection: (id: string) => void;
}

export default function AccountsTab({
  managedAccounts,
  connectionLogs,
  onAddAccount,
  onLinkAccount,
  onToggleStatus,
  onRetryConnection
}: AccountsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showLinkModal, setShowLinkModal] = useState(false);

  // Form states for linking new MT5 account
  const [newAccId, setNewAccId] = useState('');
  const [newBroker, setNewBroker] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const filteredAccounts = managedAccounts.filter(acc => 
    acc.accountId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    acc.broker.toLowerCase().includes(searchTerm.toLowerCase()) ||
    acc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLinkAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccId || !newBroker) return;

    onLinkAccount({
      name: `${newBroker} Manual`,
      accountId: newAccId,
      broker: newBroker,
      leverage: '1:100',
      type: 'REAL',
      status: 'CONNECTED',
      equity: parseFloat((15000 + Math.random() * 35000).toFixed(2)),
      dayPnl: 0,
      accuracy: 95
    });

    // Reset and close
    setNewAccId('');
    setNewBroker('');
    setNewPassword('');
    setShowLinkModal(false);
  };

  const totalEquitySum = managedAccounts.reduce((sum, acc) => sum + acc.equity, 0);

  return (
    <div className="space-y-6">
      {/* Upper header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-sans font-bold text-white mb-2">Accounts Management</h2>
          <p className="text-[#888888] text-sm max-w-2xl font-sans leading-relaxed">
            Manage your trading portfolio across multiple brokers and platforms. Real-time synchronization for MT5 and retail accounts.
          </p>
        </div>
        <button 
          onClick={() => setShowLinkModal(true)}
          className="bg-white text-black px-5 py-2.5 rounded-lg font-sans text-xs font-bold flex items-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus size={16} />
          <span>LINK NEW ACCOUNT</span>
        </button>
      </div>

      {/* Account summary statistics widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#0A0A0A] border border-border-dim p-5 flex flex-col gap-1.5 rounded-lg">
          <span className="text-[#888888] text-[10px] font-sans font-bold uppercase tracking-wider">Total Equity</span>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xl font-bold text-white">
              ${totalEquitySum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-profit text-xs font-mono font-medium">+2.4%</span>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-border-dim p-5 flex flex-col gap-1.5 rounded-lg">
          <span className="text-[#888888] text-[10px] font-sans font-bold uppercase tracking-wider">Active Accounts</span>
          <span className="font-mono text-xl font-bold text-white">
            {managedAccounts.filter(a => a.status === 'CONNECTED' || a.status === 'RUNNING').length.toString().padStart(2, '0')}
          </span>
        </div>

        <div className="bg-[#0A0A0A] border border-border-dim p-5 flex flex-col gap-1.5 rounded-lg">
          <span className="text-[#888888] text-[10px] font-sans font-bold uppercase tracking-wider">Total Leverage Avg</span>
          <span className="font-mono text-xl font-bold text-white">1:100</span>
        </div>
      </div>

      {/* MT5 trading accounts list panel */}
      <div className="bg-[#0A0A0A] border border-border-dim rounded-lg overflow-hidden">
        <div className="p-6 border-b border-border-dim flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="text-base font-sans font-bold text-white uppercase tracking-wider">MT5 Trading Accounts</h3>
          
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888888]" size={14} />
              <input 
                type="text" 
                placeholder="Search account ID..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-black border border-border-dim rounded pl-9 pr-4 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-white w-full sm:w-64 transition-all"
              />
            </div>
            <button className="border border-border-dim p-1.5 rounded flex items-center justify-center hover:bg-[#111111] text-[#888888] hover:text-white transition-colors">
              <Filter size={14} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border-dim bg-[#0c0c0c] text-[10px] font-sans font-bold text-[#888888] uppercase tracking-wider">
                <th className="px-6 py-4">Account ID</th>
                <th className="px-6 py-4">Broker</th>
                <th className="px-6 py-4">Leverage</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Equity</th>
                <th className="px-6 py-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-dim/50 font-mono text-xs">
              {filteredAccounts.map((acc) => {
                const isConnected = acc.status === 'CONNECTED' || acc.status === 'RUNNING';
                return (
                  <tr key={acc.id} className="hover:bg-[#111111] transition-colors group">
                    <td className="px-6 py-4.5 font-bold text-white">{acc.accountId}</td>
                    <td className="px-6 py-4.5 text-[#c4c7c8] font-sans">{acc.broker}</td>
                    <td className="px-6 py-4.5 text-[#888888]">{acc.leverage}</td>
                    <td className="px-6 py-4.5">
                      <span className="text-[10px] border border-border-dim px-2 py-0.5 rounded text-[#888888]">
                        {acc.type}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <button 
                        onClick={() => onToggleStatus(acc.id)}
                        className={`flex items-center gap-1.5 border w-fit px-2.5 py-1 rounded cursor-pointer transition-all ${
                          isConnected 
                            ? 'bg-profit/5 border-profit/20 text-profit' 
                            : 'bg-white/5 border-border-dim text-[#888888]'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-profit' : 'bg-neutral-600'}`}></span>
                        <span className="text-[10px] font-bold uppercase">{acc.status}</span>
                      </button>
                    </td>
                    <td className="px-6 py-4.5 text-right font-bold text-white tabular-nums">
                      ${acc.equity.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4.5 text-right">
                      <button className="text-[#888888] hover:text-white transition-opacity opacity-0 group-hover:opacity-100 p-1">
                        <MoreVertical size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Link New MT5 Account */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0A0A0A] border border-border-dim rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-border-dim flex justify-between items-center">
              <h3 className="text-white font-sans font-bold text-base flex items-center gap-2">
                <Link2 size={18} className="text-white" />
                <span>Link MT5 Terminal Account</span>
              </h3>
              <button 
                onClick={() => setShowLinkModal(false)}
                className="text-[#888888] hover:text-white transition-colors text-xl font-bold"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleLinkAccountSubmit} className="p-6 space-y-4 font-sans">
              <div>
                <label className="block text-xs text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Broker Server</label>
                <input 
                  type="text" 
                  placeholder="e.g. IC Markets Global"
                  required
                  value={newBroker}
                  onChange={(e) => setNewBroker(e.target.value)}
                  className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-sans text-white focus:border-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Account ID / Login</label>
                <input 
                  type="text" 
                  placeholder="e.g. 5041283"
                  required
                  value={newAccId}
                  onChange={(e) => setNewAccId(e.target.value)}
                  className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[#888888] uppercase tracking-wider mb-1.5 font-medium">Password</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#111111] border border-border-dim rounded px-3 py-2 text-xs font-mono text-white focus:border-white outline-none"
                />
              </div>

              <div className="bg-[#111111] border border-border-dim p-4 rounded text-xs text-[#888888] leading-relaxed">
                By linking your MT5 terminal login, Crackers reads read-only telemetry. Orders can still be routed through the execution engine locally.
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-dim">
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className="px-4 py-2 bg-transparent text-[#888888] border border-border-dim hover:text-white rounded text-xs font-sans font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-white text-black hover:bg-neutral-200 rounded text-xs font-sans font-bold transition-all active:scale-95"
                >
                  Authorize & Sync
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
