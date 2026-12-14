// frontend/src/dashboard/types.ts
export type WidgetTier = 'free' | 'pro';

export interface WidgetConfig {
  id: string;
  title: string;
  description: string;
  tier: WidgetTier;
  category: string;
  defaultSpan?: number;
}

export interface ActiveWidget {
  id: string;
  span: number;
}

export interface Board {
  id: string;
  name: string;
  widgets: ActiveWidget[];
  span?: 'minimum' | 'maximum';
}

export interface DashboardMetrics {
  netPnl: number;
  winRate: number;
  profitFactor: number;
  maxDrawdownPct: number;
  currentDrawdownPct: number;
  balance: number;
  equity: number;
  totalTrades: number;
  deposits: number;
  withdrawals: number;
  commission: number;
  swap: number;
  volume: number;
  sharpeRatio?: number;
  sortinoRatio?: number;
}