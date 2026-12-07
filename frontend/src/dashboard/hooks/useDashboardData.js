import { useEffect, useMemo, useState } from 'react';
import { api } from '@/utils/api';
import { computeMetrics, buildEquitySeries, buildCalendarMap, buildRadar, buildRecentTrades, DEMO_SUMMARY, DEMO_RECENT_TRADES } from '../data';
import { buildAccountsFromJournals } from '../data';

export default function useDashboardData() {
  const [metrics, setMetrics] = useState(() => computeMetrics([], DEMO_SUMMARY));
  const [journals, setJournals] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const [ovRes, journalsRes] = await Promise.all([
          api.get('/analytics/overview').catch(() => ({ summary: null })),
          api.get('/journals').catch(() => []),
        ]);
        if (cancelled) return;
        const overview = ovRes?.summary || null;
        const journalRows = Array.isArray(journalsRes) ? journalsRes : (Array.isArray(journalsRes?.journals) ? journalsRes.journals : []);
        const m = computeMetrics(journalRows, overview);
        setJournals(journalRows);
        setAccounts(buildAccountsFromJournals(journalRows));
        setMetrics({
          ...m,
          equity: buildEquitySeries(journalRows, 30),
          calendar: buildCalendarMap(journalRows),
          radar: buildRadar(m),
          recent: buildRecentTrades(journalRows, 12),
          openPositions: journalRows.filter((j) => j.exit_time == null),
          notes: journalRows.filter((j) => j.notes).slice(0, 12).map((j) => ({ id: j.id, symbol: j.symbol, position: j.position, close: j.exit_time, pnl: j.pnl, notes: j.notes })),
        });
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e);
        const m = computeMetrics([], DEMO_SUMMARY);
        setMetrics({
          ...m,
          equity: buildEquitySeries(DEMO_RECENT_TRADES, 30),
          calendar: buildCalendarMap(DEMO_RECENT_TRADES),
          radar: buildRadar(m),
          recent: buildRecentTrades(DEMO_RECENT_TRADES, 12),
          openPositions: [],
          notes: [],
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  return { metrics, journals, accounts, loading, error };
}