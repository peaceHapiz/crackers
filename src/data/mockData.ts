import { TradeLog, ManagedAccount, ConnectionLog, MarketPrice } from '../types';

export const INITIAL_RECENT_TRADES: TradeLog[] = [
  {
    id: '1',
    orderId: 'TR-10023',
    timestamp: '2026-07-15T16:40:00Z',
    symbol: 'XAUUSD',
    type: 'BUY',
    lot: 0.50,
    entryPrice: 2345.82,
    closePrice: 2351.10,
    pnl: 264.00,
    status: 'CLOSED'
  },
  {
    id: '2',
    orderId: 'TR-10022',
    timestamp: '2026-07-15T15:12:00Z',
    symbol: 'EURUSD',
    type: 'SELL',
    lot: 1.00,
    entryPrice: 1.0821,
    closePrice: 1.0832,
    pnl: -110.00,
    status: 'CLOSED'
  },
  {
    id: '3',
    orderId: 'TR-10021',
    timestamp: '2026-07-15T14:55:00Z',
    symbol: 'BTCUSD',
    type: 'BUY',
    lot: 0.10,
    entryPrice: 65420.00,
    closePrice: 65980.00,
    pnl: 56.00,
    status: 'CLOSED'
  },
  {
    id: '4',
    orderId: 'TR-10020',
    timestamp: '2026-07-15T12:30:00Z',
    symbol: 'GBPUSD',
    type: 'BUY',
    lot: 0.80,
    entryPrice: 1.2650,
    closePrice: 1.2692,
    pnl: 336.00,
    status: 'CLOSED'
  },
  {
    id: '5',
    orderId: 'TR-10019',
    timestamp: '2026-07-15T10:15:00Z',
    symbol: 'USDJPY',
    type: 'SELL',
    lot: 1.50,
    entryPrice: 156.40,
    closePrice: 156.45,
    pnl: -75.00,
    status: 'CLOSED'
  }
];

export const INITIAL_MANAGED_ACCOUNTS: ManagedAccount[] = [
  {
    id: 'ma-1',
    name: 'Master Scalper v3',
    accountId: '481-229-X',
    broker: 'IC Markets Global',
    leverage: '1:500',
    type: 'REAL',
    status: 'RUNNING',
    equity: 124002.50,
    dayPnl: 124.50,
    accuracy: 92
  },
  {
    id: 'ma-2',
    name: 'HFT Gold Arbitrage',
    accountId: '102-393-A',
    broker: 'Crackers Internal',
    leverage: '1:100',
    type: 'DEMO',
    status: 'PAUSED',
    equity: 1000000.00,
    lastSession: -42.00,
    ddLimit: 2.5
  },
  {
    id: 'ma-3',
    name: 'Exness Scalp',
    accountId: '1104-B09',
    broker: 'Exness Ltd',
    leverage: '1:2000',
    type: 'REAL',
    status: 'DISCONNECTED',
    equity: 0.00,
    lastSession: 0.00,
    ddLimit: 5.0
  },
  {
    id: 'ma-4',
    name: 'Swing Alpha Prime',
    accountId: '209-322-S',
    broker: 'Pepperstone AU',
    leverage: '1:30',
    type: 'REAL',
    status: 'RUNNING',
    equity: 52110.12,
    dayPnl: 489.20,
    accuracy: 88
  }
];

export const INITIAL_TRADE_LOGS: TradeLog[] = [
  {
    id: 'log-1',
    orderId: '#98231-BF',
    timestamp: '2026-07-15T16:02:11Z',
    symbol: 'BTC/USDT',
    type: 'BUY',
    lot: 1.25,
    entryPrice: 64231.50,
    closePrice: 67112.80,
    pnl: 2881.30,
    status: 'CLOSED'
  },
  {
    id: 'log-2',
    orderId: '#98229-XL',
    timestamp: '2026-07-15T15:45:00Z',
    symbol: 'ETH/USDT',
    type: 'SELL',
    lot: 14.50,
    entryPrice: 3450.20,
    closePrice: 3510.45,
    pnl: -873.62,
    status: 'CLOSED'
  },
  {
    id: 'log-3',
    orderId: '#98225-TR',
    timestamp: '2026-07-15T15:10:55Z',
    symbol: 'XAU/USD',
    type: 'BUY',
    lot: 0.10,
    entryPrice: 2155.00,
    closePrice: 2178.50,
    pnl: 2.35,
    status: 'PENDING'
  },
  {
    id: 'log-4',
    orderId: '#98220-ZZ',
    timestamp: '2026-07-15T14:22:00Z',
    symbol: 'SOL/USDT',
    type: 'BUY',
    lot: 100.0,
    entryPrice: 145.22,
    closePrice: 152.88,
    pnl: 766.00,
    status: 'CLOSED'
  },
  {
    id: 'log-5',
    orderId: '#98218-WW',
    timestamp: '2026-07-15T13:05:00Z',
    symbol: 'BTC/USDT',
    type: 'SELL',
    lot: 0.50,
    entryPrice: 68400.00,
    closePrice: 69150.25,
    pnl: -375.12,
    status: 'CLOSED'
  },
  {
    id: 'log-6',
    orderId: '#98215-QA',
    timestamp: '2026-07-15T11:40:00Z',
    symbol: 'ETH/USDT',
    type: 'BUY',
    lot: 2.00,
    entryPrice: 3100.00,
    closePrice: 3250.00,
    pnl: 300.00,
    status: 'CLOSED'
  },
  {
    id: 'log-7',
    orderId: '#98211-OP',
    timestamp: '2026-07-15T09:12:00Z',
    symbol: 'SOL/USDT',
    type: 'SELL',
    lot: 50.0,
    entryPrice: 148.50,
    closePrice: 144.10,
    pnl: 220.00,
    status: 'CLOSED'
  },
  {
    id: 'log-8',
    orderId: '#98205-MK',
    timestamp: '2026-07-14T22:30:00Z',
    symbol: 'XAU/USD',
    type: 'BUY',
    lot: 0.25,
    entryPrice: 2160.40,
    closePrice: 2155.10,
    pnl: -132.50,
    status: 'CLOSED'
  }
];

export const INITIAL_CONNECTION_LOGS: ConnectionLog[] = [
  {
    id: 'cl-1',
    timestamp: '14:02:11',
    type: 'sync',
    message: 'Sync complete for account #8829-X01',
    details: '2ms latency'
  },
  {
    id: 'cl-2',
    timestamp: '13:45:00',
    type: 'error',
    message: 'Connection timeout on #1104-B09 (Exness)',
    details: 'RETRY'
  },
  {
    id: 'cl-3',
    timestamp: '12:10:55',
    type: 'info',
    message: 'New login session initiated from London, UK',
    details: 'IP 192.168.1.1'
  }
];

export const INITIAL_MARKET_PRICES: MarketPrice[] = [
  { symbol: 'EURUSD', price: 1.0842, change: 0.0015 },
  { symbol: 'GBPUSD', price: 1.2655, change: 0.0024 },
  { symbol: 'USDJPY', price: 151.22, change: -0.45 },
  { symbol: 'XAUUSD', price: 2178.45, change: 12.80 },
  { symbol: 'BTCUSD', price: 66402.10, change: -124.50 },
  { symbol: 'ETHUSD', price: 3450.80, change: -18.20 },
  { symbol: 'SOLUSD', price: 145.55, change: 3.10 }
];

export const ASSET_PERFORMANCE = [
  { symbol: 'BTC-USD.PERP', pnl: 12402.10, trades: 42, winRate: 78.5, volume: '4.2M' },
  { symbol: 'ETH-USD.PERP', pnl: -2145.50, trades: 18, winRate: 44.2, volume: '1.8M' },
  { symbol: 'SOL-USD.PERP', pnl: 8940.00, trades: 31, winRate: 67.1, volume: '940K' },
  { symbol: 'LINK-USD.PERP', pnl: 1250.00, trades: 12, winRate: 83.3, volume: '150K' }
];
