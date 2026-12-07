import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import { selectDashboard, DEMO_SUMMARY, buildAccountsFromJournals } from '../data';
import { buildDemoTrades, DEMO_ACCOUNTS, demoExtras } from '../data/demoTradingData';

function demoState() {
  const rows = buildDemoTrades();
  const { metrics } = selectDashboard(rows, { overviewSummary: DEMO_SUMMARY });
  return { journals: rows, accounts: DEMO_ACCOUNTS, metrics: { ...metrics, ...demoExtras(rows) }, isDemo: true };
}

export default function useDashboardData() {
  const [state, setState] = useState(() => ({ ...demoState(), loading: true, error: null }));

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [ovRes, journalsRes] = await Promise.all([
          api.get('/analytics/overview').catch(() => ({ summary: null })),
          api.get('/journals').catch(() => []),
        ]);
        if (cancelled) return;
        const rows = Array.isArray(journalsRes) ? journalsRes : (Array.isArray(journalsRes?.journals) ? journalsRes.journals : []);
        if (rows.length === 0) {
          // No real broker data yet: keep the demo workspace fully populated.
          setState({ ...demoState(), loading: false, error: null });
          return;
        }
        const { metrics } = selectDashboard(rows, { overviewSummary: ovRes?.summary || DEMO_SUMMARY });
        setState({ journals: rows, accounts: buildAccountsFromJournals(rows), metrics, isDemo: false, loading: false, error: null });
      } catch (e) {
        if (!cancelled) setState({ ...demoState(), loading: false, error: e });
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  return state;
}
