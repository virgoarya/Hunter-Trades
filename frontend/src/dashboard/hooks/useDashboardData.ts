// frontend/src/dashboard/hooks/useDashboardData.ts
import { useEffect, useState } from 'react';
import { DashboardMetrics } from '../types';
import { DEMO_JOURNALS, DEMO_SUMMARY as DEMO_OV, computeMetrics } from '../data';

export interface JournalRow {
  id: string;
  symbol?: string;
  position?: string;
  pnl?: number;
  entry_time?: string;
  exit_time?: string;
  created_at?: string;
}

export interface DashboardData {
  journals: JournalRow[];
  accounts: unknown[];
  metrics: DashboardMetrics & Record<string, unknown>;
  loading: boolean;
  error: string | null;
  isDemo: boolean;
}

const m = computeMetrics(DEMO_JOURNALS, DEMO_OV);
const DEMO_METRICS: DashboardMetrics & Record<string, unknown> = {
  netPnl: m.netPnl,
  winRate: m.winRate,
  profitFactor: m.profitFactor,
  maxDrawdownPct: 0,
  currentDrawdownPct: 0,
  balance: 10000 + m.netPnl,
  equity: 10000 + m.netPnl,
  totalTrades: m.totalTrades,
  deposits: 10000,
  withdrawals: 0,
  commission: 0,
  swap: 0,
  volume: 0,
  wins: m.wins,
  losses: m.losses,
  grossProfit: m.grossProfit,
  grossLossAbs: m.grossLossAbs,
  avgWin: m.avgWin,
  avgLoss: m.avgLoss,
  avgHold: '1h 12m',
};

function demoState(): DashboardData {
  return {
    journals: DEMO_JOURNALS,
    accounts: [],
    metrics: DEMO_METRICS,
    isDemo: true,
    loading: false,
    error: null,
  };
}

async function delay<T>(ms: number, value: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

export default function useDashboardData(): DashboardData {

  const [state, setState] = useState<DashboardData>(() => ({ ...demoState(), loading: true }));

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        await delay(500, undefined);
        if (!cancelled) {
          setState({ ...demoState(), loading: false, error: null });
        }
      } catch (e) {
        if (!cancelled) setState({ ...demoState(), loading: false, error: e instanceof Error ? e.message : 'Unknown error' });
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  return state;
}

export { useDashboardData };