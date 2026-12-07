import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import { selectDashboard, DEMO_SUMMARY, buildAccountsFromJournals } from '../data';

export default function useDashboardData() {
  const [metrics, setMetrics] = useState(() => selectDashboard([], { overviewSummary: DEMO_SUMMARY }).metrics);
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
        const { metrics: m } = selectDashboard(journalRows, { overviewSummary: overview });
        setJournals(journalRows);
        setAccounts(buildAccountsFromJournals(journalRows));
        setMetrics(m);
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e);
        const { metrics: m } = selectDashboard([], { overviewSummary: DEMO_SUMMARY });
        setMetrics(m);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  return { metrics, journals, accounts, loading, error };
}