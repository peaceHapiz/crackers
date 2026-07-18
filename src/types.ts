export interface TradeLog {
  id: string;
  orderId: string;
  timestamp: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  lot: number;
  entryPrice: number;
  closePrice: number;
  pnl: number;
  status: 'CLOSED' | 'PENDING';
}

export interface ManagedAccount {
  id: string;
  name: string;
  accountId: string;
  broker: string;
  leverage: string;
  type: 'REAL' | 'DEMO';
  status: 'CONNECTED' | 'DISCONNECTED' | 'PAUSED' | 'RUNNING';
  equity: number;
  dayPnl?: number;
  accuracy?: number;
  lastSession?: number;
  ddLimit?: number;
}

export interface ConnectionLog {
  id: string;
  timestamp: string;
  type: 'sync' | 'error' | 'info';
  message: string;
  details?: string;
}

export interface AlertRule {
  id: string;
  symbol: string;
  type: 'ABOVE' | 'BELOW';
  targetPrice: number;
  isActive: boolean;
  createdAt: string;
}

export interface AlertTrigger {
  id: string;
  timestamp: string;
  symbol: string;
  message: string;
  price: number;
}

export interface MarketPrice {
  symbol: string;
  price: number;
  change: number;
}
