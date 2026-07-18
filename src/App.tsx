import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewTab from './components/OverviewTab';
import AnalyticsTab from './components/AnalyticsTab';
import AccountsTab from './components/AccountsTab';
import LogsTab from './components/LogsTab';
import AlertsTab from './components/AlertsTab';
import SettingsTab from './components/SettingsTab';

import { 
  INITIAL_RECENT_TRADES, 
  INITIAL_MANAGED_ACCOUNTS, 
  INITIAL_TRADE_LOGS, 
  INITIAL_CONNECTION_LOGS,
  INITIAL_MARKET_PRICES 
} from './data/mockData';

import { TradeLog, ManagedAccount, ConnectionLog, AlertRule, AlertTrigger, MarketPrice } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  
  // Simulated core state
  const [managedAccounts, setManagedAccounts] = useState<ManagedAccount[]>(INITIAL_MANAGED_ACCOUNTS);
  const [connectionLogs, setConnectionLogs] = useState<ConnectionLog[]>(INITIAL_CONNECTION_LOGS);
  const [recentTrades, setRecentTrades] = useState<TradeLog[]>(INITIAL_RECENT_TRADES);
  const [tradeLogs, setTradeLogs] = useState<TradeLog[]>(INITIAL_TRADE_LOGS);
  
  // Custom price alarms state
  const [alertsRules, setAlertsRules] = useState<AlertRule[]>([
    { id: 'ar-1', symbol: 'XAUUSD', type: 'ABOVE', targetPrice: 2180.00, isActive: true, createdAt: '2026-07-15T10:00:00Z' },
    { id: 'ar-2', symbol: 'BTCUSD', type: 'BELOW', targetPrice: 66000.00, isActive: true, createdAt: '2026-07-15T12:00:00Z' }
  ]);
  const [alertsTriggers, setAlertsTriggers] = useState<AlertTrigger[]>([]);
  const [pendingAlertsCount, setPendingAlertsCount] = useState(0);

  // Live market quotes state
  const [marketPrices, setMarketPrices] = useState<MarketPrice[]>(INITIAL_MARKET_PRICES);

  // Settings configuration
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [simulationInterval, setSimulationInterval] = useState<number>(3000);
  const [maxDrawdownLimit, setMaxDrawdownLimit] = useState<number>(4);

  // Dynamic values derived from account state and ticker feeds
  const [totalEquity, setTotalEquity] = useState<number>(10570.00);
  const [totalBalance, setTotalBalance] = useState<number>(10000.00);
  const [floatingPnl, setFloatingPnl] = useState<number>(570.00);
  const [marginLevel, setMarginLevel] = useState<number>(245.3);

  // Simulation engine loop
  useEffect(() => {
    if (!isSimulating) return;

    const timer = setInterval(() => {
      // 1. Randomly fluctuate active quotes
      setMarketPrices((prevPrices) => {
        const nextPrices = prevPrices.map((item) => {
          const isUSDJPY = item.symbol === 'USDJPY';
          const isBTC = item.symbol === 'BTCUSD';
          const fluctuationPercent = (Math.random() - 0.5) * (isBTC ? 0.003 : 0.001);
          const priceChange = item.price * fluctuationPercent;
          const nextPrice = item.price + priceChange;

          // 2. Check price alarms rules breaches
          alertsRules.forEach((rule) => {
            if (rule.isActive && rule.symbol === item.symbol) {
              const isBreachedAbove = rule.type === 'ABOVE' && nextPrice >= rule.targetPrice && item.price < rule.targetPrice;
              const isBreachedBelow = rule.type === 'BELOW' && nextPrice <= rule.targetPrice && item.price > rule.targetPrice;

              if (isBreachedAbove || isBreachedBelow) {
                // Trigger alarm trigger!
                const timestamp = new Date().toLocaleTimeString();
                const newTrigger: AlertTrigger = {
                  id: `trig-${Math.floor(Math.random() * 10000)}`,
                  timestamp,
                  symbol: rule.symbol,
                  message: `${rule.symbol} Price breached target of $${rule.targetPrice.toLocaleString()} (${rule.type})`,
                  price: parseFloat(nextPrice.toFixed(2))
                };

                setAlertsTriggers((prev) => [newTrigger, ...prev]);
                setPendingAlertsCount((prev) => prev + 1);
                
                // Set rule to inactive
                setAlertsRules((prevRules) => 
                  prevRules.map((r) => r.id === rule.id ? { ...r, isActive: false } : r)
                );
              }
            }
          });

          return {
            ...item,
            price: parseFloat(nextPrice.toFixed(isBTC ? 1 : 4)),
            change: item.change + priceChange
          };
        });
        return nextPrices;
      });

      // 3. Fluctuate floating PNL slightly & corresponding equity values
      setFloatingPnl((prevFloat) => {
        const pnlChange = (Math.random() - 0.5) * 15;
        const nextFloat = Math.max(10, prevFloat + pnlChange);
        setTotalEquity(totalBalance + nextFloat);
        return parseFloat(nextFloat.toFixed(2));
      });

      // 4. Slightly fluctuate margin levels
      setMarginLevel((prevMargin) => {
        const marginChange = (Math.random() - 0.5) * 1.5;
        return parseFloat(Math.max(100, prevMargin + marginChange).toFixed(1));
      });

      // 5. Fluctuate IC Markets account equity value
      setManagedAccounts((prevAccs) => 
        prevAccs.map((acc) => {
          if (acc.status === 'RUNNING' || acc.status === 'CONNECTED') {
            const accFluc = (Math.random() - 0.5) * 45;
            const nextEquity = Math.max(0, acc.equity + accFluc);
            const dayPnlFluc = (Math.random() - 0.5) * 5;
            return {
              ...acc,
              equity: parseFloat(nextEquity.toFixed(2)),
              dayPnl: acc.dayPnl !== undefined ? parseFloat((acc.dayPnl + dayPnlFluc).toFixed(2)) : undefined
            };
          }
          return acc;
        })
      );

      // 6. Occasionally insert a live synchronisation connection log to simulate live connectivity!
      if (Math.random() > 0.75) {
        const randomAcc = managedAccounts[Math.floor(Math.random() * managedAccounts.length)];
        const latency = Math.floor(1 + Math.random() * 5);
        const timestamp = new Date().toLocaleTimeString();
        const newLog: ConnectionLog = {
          id: `cl-${Math.floor(Math.random() * 10000)}`,
          timestamp,
          type: 'sync',
          message: `Sync complete for account ${randomAcc.accountId}`,
          details: `${latency}ms latency`
        };
        setConnectionLogs((prev) => [newLog, ...prev.slice(0, 15)]);
      }

    }, simulationInterval);

    return () => clearInterval(timer);
  }, [isSimulating, simulationInterval, alertsRules, totalBalance, managedAccounts]);

  // Methods
  const handleAddAccount = () => {
    // Adds a quick random simulated account
    const suffixes = ['X', 'A', 'S', 'P', 'R'];
    const randomId = `${Math.floor(100 + Math.random() * 800)}-${Math.floor(100 + Math.random() * 800)}-${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
    const brokers = ['IC Markets Global', 'Pepperstone AU', 'Exness Ltd', 'XM Global'];
    const chosenBroker = brokers[Math.floor(Math.random() * brokers.length)];
    
    const newAccount: ManagedAccount = {
      id: `ma-${Math.floor(Math.random() * 10000)}`,
      name: `Copybot Scalper ${suffixes[Math.floor(Math.random() * suffixes.length)]}`,
      accountId: randomId,
      broker: chosenBroker,
      leverage: '1:500',
      type: 'REAL',
      status: 'RUNNING',
      equity: parseFloat((5000 + Math.random() * 45000).toFixed(2)),
      dayPnl: parseFloat((100 + Math.random() * 300).toFixed(2)),
      accuracy: Math.floor(82 + Math.random() * 15)
    };

    setManagedAccounts((prev) => [...prev, newAccount]);

    // Insert sync log
    const timestamp = new Date().toLocaleTimeString();
    const newLog: ConnectionLog = {
      id: `cl-${Math.floor(Math.random() * 10000)}`,
      timestamp,
      type: 'info',
      message: `Successfully linked and synced copybot ${randomId}`,
      details: 'OK'
    };
    setConnectionLogs((prev) => [newLog, ...prev]);
  };

  const handleLinkNewAccount = (acc: Omit<ManagedAccount, 'id'>) => {
    const newAcc: ManagedAccount = {
      ...acc,
      id: `ma-${Math.floor(Math.random() * 10000)}`
    };
    setManagedAccounts((prev) => [...prev, newAcc]);

    // Insert sync log
    const timestamp = new Date().toLocaleTimeString();
    const newLog: ConnectionLog = {
      id: `cl-${Math.floor(Math.random() * 10000)}`,
      timestamp,
      type: 'info',
      message: `Linked MT5 account ${acc.accountId} with Broker ${acc.broker}`,
      details: 'Synced'
    };
    setConnectionLogs((prev) => [newLog, ...prev]);
  };

  const handleAddTrade = (newTrade: Omit<TradeLog, 'id'>) => {
    const tradeWithId: TradeLog = {
      ...newTrade,
      id: `trade-${Math.floor(Math.random() * 10000)}`
    };

    // Update lists
    setRecentTrades((prev) => [tradeWithId, ...prev]);
    setTradeLogs((prev) => [tradeWithId, ...prev]);

    // Adjust overall balance based on PnL
    setTotalBalance((prev) => parseFloat((prev + newTrade.pnl).toFixed(2)));
    setTotalEquity((prev) => parseFloat((prev + newTrade.pnl).toFixed(2)));
  };

  const handleToggleAccountStatus = (id: string) => {
    setManagedAccounts((prevAccs) => 
      prevAccs.map((acc) => {
        if (acc.id === id) {
          const nextStatus = acc.status === 'CONNECTED' || acc.status === 'RUNNING' ? 'DISCONNECTED' : 'RUNNING';
          
          // Insert connection logs
          const timestamp = new Date().toLocaleTimeString();
          const newLog: ConnectionLog = {
            id: `cl-${Math.floor(Math.random() * 10000)}`,
            timestamp,
            type: nextStatus === 'RUNNING' ? 'info' : 'error',
            message: `Account ID ${acc.accountId} status transitioned to ${nextStatus}`,
            details: nextStatus === 'RUNNING' ? 'Sync On' : 'Offline'
          };
          setConnectionLogs((prev) => [newLog, ...prev]);

          return { ...acc, status: nextStatus };
        }
        return acc;
      })
    );
  };

  const handleRetryConnection = (logId: string) => {
    // Retry connection activity simulation
    setConnectionLogs((prevLogs) => 
      prevLogs.map((log) => {
        if (log.id === logId) {
          return {
            ...log,
            message: 'Sync re-established for account #1104-B09',
            type: 'info',
            details: 'Re-connected'
          };
        }
        return log;
      })
    );

    // Reconnect the offline Exness account
    setManagedAccounts((prevAccs) => 
      prevAccs.map((acc) => 
        acc.accountId === '1104-B09' 
          ? { ...acc, status: 'CONNECTED', equity: 24500.00 } 
          : acc
      )
    );
  };

  const handleAddAlertRule = (rule: Omit<AlertRule, 'id' | 'createdAt'>) => {
    const newRule: AlertRule = {
      ...rule,
      id: `ar-${Math.floor(Math.random() * 10000)}`,
      createdAt: new Date().toISOString()
    };
    setAlertsRules((prev) => [newRule, ...prev]);
  };

  const handleToggleAlertRule = (id: string) => {
    setAlertsRules((prevRules) => 
      prevRules.map((rule) => 
        rule.id === id ? { ...rule, isActive: !rule.isActive } : rule
      )
    );
  };

  const handleDeleteAlertRule = (id: string) => {
    setAlertsRules((prevRules) => prevRules.filter((rule) => rule.id !== id));
  };

  const handleClearTriggers = () => {
    setAlertsTriggers([]);
    setPendingAlertsCount(0);
  };

  const handleResetDatabase = () => {
    // Restore default datasets
    setManagedAccounts(INITIAL_MANAGED_ACCOUNTS);
    setConnectionLogs(INITIAL_CONNECTION_LOGS);
    setRecentTrades(INITIAL_RECENT_TRADES);
    setTradeLogs(INITIAL_TRADE_LOGS);
    setTotalEquity(10570.00);
    setTotalBalance(10000.00);
    setFloatingPnl(570.00);
    setMarginLevel(245.3);
    setAlertsRules([
      { id: 'ar-1', symbol: 'XAUUSD', type: 'ABOVE', targetPrice: 2180.00, isActive: true, createdAt: '2026-07-15T10:00:00Z' },
      { id: 'ar-2', symbol: 'BTCUSD', type: 'BELOW', targetPrice: 66000.00, isActive: true, createdAt: '2026-07-15T12:00:00Z' }
    ]);
    setAlertsTriggers([]);
    setPendingAlertsCount(0);
  };

  return (
    <div className="bg-black text-[#e5e2e1] min-h-screen relative font-sans selection:bg-white selection:text-black">
      {/* Sidebar navigation panel */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'alerts') {
            setPendingAlertsCount(0); // clear active alert badges on view
          }
        }} 
        pendingAlertsCount={pendingAlertsCount}
      />

      {/* Main app canvas wrapper */}
      <div className="flex flex-col min-h-screen">
        {/* Header toolbar */}
        <Header 
          activeTab={activeTab} 
          isSimulating={isSimulating}
          setIsSimulating={setIsSimulating}
          marketPrices={marketPrices}
          totalEquity={totalEquity}
          floatingPnl={floatingPnl}
        />

        {/* Dynamic content view renderer */}
        <main className="ml-64 p-8 flex-1 pb-16">
          {activeTab === 'overview' && (
            <OverviewTab 
              equity={totalEquity}
              balance={totalBalance}
              floatingPnl={floatingPnl}
              margin={marginLevel}
              managedAccounts={managedAccounts}
              recentTrades={recentTrades}
              onAddAccount={handleAddAccount}
              onAddTrade={handleAddTrade}
              toggleAccountStatus={handleToggleAccountStatus}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab />
          )}

          {activeTab === 'accounts' && (
            <AccountsTab 
              managedAccounts={managedAccounts}
              connectionLogs={connectionLogs}
              onAddAccount={handleAddAccount}
              onLinkAccount={handleLinkNewAccount}
              onToggleStatus={handleToggleAccountStatus}
              onRetryConnection={handleRetryConnection}
            />
          )}

          {activeTab === 'logs' && (
            <LogsTab tradeLogs={tradeLogs} />
          )}

          {activeTab === 'alerts' && (
            <AlertsTab 
              alertsRules={alertsRules}
              alertsTriggers={alertsTriggers}
              onAddRule={handleAddAlertRule}
              onToggleRule={handleToggleAlertRule}
              onDeleteRule={handleDeleteAlertRule}
              onClearTriggers={handleClearTriggers}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab />
          )}
        </main>

      </div>
    </div>
  );
}
