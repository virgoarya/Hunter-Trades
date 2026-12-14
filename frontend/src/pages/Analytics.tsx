import { Fragment, useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';
import TradingViewWidget from '@/components/charts/TradingViewWidget';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';

const SESSION_BUCKETS = [
  { label: '00-04', start: 0 },
  { label: '04-08', start: 4 },
  { label: '08-12', start: 8 },
  { label: '12-16', start: 12 },
  { label: '16-20', start: 16 },
  { label: '20-24', start: 20 }
];

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [emotions, setEmotions] = useState([]);
  const [drawdownData, setDrawdownData] = useState([]);
  const [sessionHeatmap, setSessionHeatmap] = useState([]);
  const [insights, setInsights] = useState([]);
  const [insightStatus, setInsightStatus] = useState(null);
  const [revealing, setRevealing] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, emotionsRes, detailedRes, sessionsRes, metricsRes, insightStatusRes] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/analytics/emotions'),
          api.get('/analytics/detailed'),
          api.get('/analytics/sessions'),
          api.get('/analytics/metrics?range=30'),
          api.get('/analytics/insights/status')
        ]);
        setSummary(summaryRes.summary);
        setEmotions(emotionsRes);
        setInsights(buildInsights(metricsRes));
        setInsightStatus(insightStatusRes);
        setDrawdownData(detailedRes.drawdown);
        setSessionHeatmap(sessionsRes.rows || []);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Prepare chart data for bar chart (Profit by Emotion)
  const chartData = useMemo(() => {
    if (!emotions.length) return [];
    return emotions.map(e => ({
      name: e.emotion,
      pnl: parseFloat(e.total_pnl),
      avgPnL: parseFloat(e.avg_pnl)
    }));
  }, [emotions]);

  // Build heatmap matrix: symbol rows x session bucket columns
  const sessionMatrix = useMemo(() => {
    const symbols = [...new Set(sessionHeatmap.map(r => r.symbol))].sort();
    return symbols.map(symbol => ({
      name: symbol,
      buckets: SESSION_BUCKETS.map(bucket => {
        const match = sessionHeatmap.find(r =>
          r.symbol === symbol && r.hour >= bucket.start && r.hour < bucket.start + 4
        );
        return {
          label: bucket.label,
          pnl: match ? parseFloat(match.pnl) : 0,
          trades: match ? parseInt(match.trades) : 0,
          wins: match ? parseInt(match.wins) : 0
        };
      })
    }));
  }, [sessionHeatmap]);

  // Intensity scale: darkest cell = largest absolute PnL
  const maxAbs = useMemo(
    () => sessionMatrix.reduce((max, row) =>
      Math.max(max, ...row.buckets.map(b => Math.abs(b.pnl))), 0),
    [sessionMatrix]
  );

  const getHeatStyle = (pnl, trades) => {
    if (trades === 0) return { background: 'transparent', color: 'var(--color-text-muted)' };
    if (pnl === 0) return { background: 'transparent', color: 'var(--color-text)' };
    const intensity = maxAbs > 0 ? Math.min(1, Math.abs(pnl) / maxAbs) : 0;
    const alpha = Math.round((0.15 + 0.8 * intensity) * 100);
    const hue = pnl > 0 ? 'var(--color-success)' : 'var(--color-danger)';
    return {
      background: `color-mix(in srgb, ${hue} ${alpha}%, transparent)`,
      color: pnl > 0 ? 'var(--color-success)' : 'var(--color-danger)'
    };
  };

  // Rule-based insights from metrics (no external feed)
  function buildInsights(metrics) {
    if (!metrics) return [];
    const insights = [];
    if (metrics.profit_factor != null && metrics.profit_factor < 1.3) {
      insights.push({
        id: 'pf_low',
        text: `Profit factor rendah (${Number(metrics.profit_factor).toFixed(2)}) — perbaiki manajemen risiko atau jumlah trade tidak optimal.`
      });
    }
    if (metrics.max_drawdown_pct != null && metrics.max_drawdown_pct > 15) {
      insights.push({
        id: 'dd_high',
        text: `Max drawdown ${Number(metrics.max_drawdown_pct).toFixed(1)}% melewati 15% — kecilkan ukuran posisi.`
      });
    }
    if (metrics.hold_time_sweet_spot_pct != null && metrics.hold_time_sweet_spot_pct > 0) {
      insights.push({
        id: 'hold',
        text: `Holding ${(Number(metrics.hold_time_sweet_spot_pct)).toFixed(0)}% trade di sweet spot dinamis.`
      });
    }
    if (metrics.recovery_after_loss != null && metrics.recovery_after_loss > 0) {
      insights.push({
        id: 'recovery',
        text: `Butuh ${Number(metrics.recovery_after_loss).toFixed(1)}x keuntungan untuk pulih setelah loss.`
      });
    }
    if (metrics.best_weekday) {
      insights.push({
        id: 'weekday',
        text: `Bulan terbaik: ${metrics.best_weekday}.`
      });
    }
    if (insights.length === 0) {
      insights.push({ id: 'ok', text: 'Performa konsisten. Terus kelola risiko secara disiplin.' });
    }
    return insights.slice(0, 8);
  }

  const revealInsight = async () => {
    setRevealing(true);
    try {
      const res = await api.post('/analytics/insights/reveal');
      if (res && res.unlimited) {
        setInsightStatus(prev => ({ ...prev, unlimited: true, limit: null, used: 0 }));
      } else {
        const nextUsed = (insightStatus?.used ?? 0) + 1;
        setInsightStatus(prev => prev ? { ...prev, used: nextUsed } : prev);
      }
    } catch (error) {
      console.error('Reveal failed:', error);
    } finally {
      setRevealing(false);
    }
  };

  // Format number as currency
  const formatCurrency = (val) => {
    if (val === null || val === undefined) return '0';
    return `${val >= 0 ? '+' : ''}${parseFloat(String(val)).toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="empty-state">
        <div className="loader">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page__inner">
        <header className="page__head">
          <button type="button" onClick={() => navigate('/app/dashboard')} className="back-btn">← Back</button>
          <h1 className="page__title">Analytics</h1>
        </header>

        {/* Summary Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{summary?.total_trades || 0}</div>
            <div className="stat-label">Total Trades</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: summary?.win_rate >= 50 ? 'var(--color-success)' : 'var(--color-danger)' }}>
              {summary?.win_rate || '0%'}
            </div>
            <div className="stat-label">Win Rate</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: (summary?.total_pnl || 0) >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
              {formatCurrency(summary?.total_pnl || 0)}
            </div>
            <div className="stat-label">Total PnL</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{summary?.avg_pnl !== undefined ? formatCurrency(summary.avg_pnl) : '—'}</div>
            <div className="stat-label">Avg PnL</div>
          </div>
        </div>

        {/* Live Market View */}
        <section className="card" style={{ padding: 0 }}>
          <TradingViewWidget symbol="BTCUSDT" interval="D" />
        </section>

        {/* Charts */}
        <section className="card">
          <div className="card-head">
            <h3 className="card-head__title">Profit by Emotion</h3>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-text-muted)" />
                <YAxis stroke="var(--color-text-muted)" />
                <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }} />
                <Legend wrapperStyle={{ fontSize: 'var(--font-size-sm)' }} />
                <Bar dataKey="pnl" fill="var(--color-primary)" name="Total PnL" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="muted">No emotion data yet. Start journaling to see this chart.</p>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h3 className="card-head__title">Drawdown Analysis</h3>
            <button type="button" className="btn btn-sm btn-outline" onClick={() => window.location.href = '/api/analytics/export'}>Export CSV</button>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={drawdownData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="date" stroke="var(--color-text-muted)" />
              <YAxis dataKey="value" stroke="var(--color-text-muted)" />
              <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }} />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="card">
          <div className="card-head">
            <h3 className="card-head__title">Entry Session Heatmap</h3>
          </div>
          <p className="muted mb-4">
            PnL per jam entry (WIB) &amp; pasar. Kotak lebih gelap = besar (bisa negatif).
          </p>
          {sessionMatrix.length > 0 ? (
            <div className="session-heatmap">
              <div className="heatmap">
                <div />
                {SESSION_BUCKETS.map(bucket => (
                  <div key={bucket.label} className="heatmap__label">{bucket.label}</div>
                ))}
                {sessionMatrix.map(row => (
                  <Fragment key={row.name}>
                    <div className="heatmap__label">{row.name}</div>
                    {row.buckets.map(bucket => {
                      const style = getHeatStyle(bucket.pnl, bucket.trades);
                      const empty = bucket.trades === 0;
                      const title = `${row.name} · ${bucket.label} — ${formatCurrency(bucket.pnl)} · ${bucket.trades} trades · ${bucket.wins} wins`;
                      return (
                        <div
                          key={bucket.label}
                          title={title}
                          className={`heatmap__cell ${empty ? 'empty' : ''}`}
                          style={style}
                        >
                          {empty ? '—' : `${bucket.pnl > 0 ? '+' : ''}${bucket.pnl.toFixed(0)}`}
                        </div>
                      );
                    })}
                  </Fragment>
                ))}
              </div>
            </div>
          ) : (
            <p className="muted">No session data yet. Start journaling to see this chart.</p>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h3 className="card-head__title">Top Performing Emotions</h3>
          </div>
          {emotions.length > 0 ? (
            <div className="rank-list">
              {[...emotions]
                .sort((a, b) => parseFloat(b.total_pnl) - parseFloat(a.total_pnl))
                .slice(0, 5)
                .map((e, i) => (
                  <div key={e.emotion} className="rank-row rank-row--static">
                    <span className="rank-index" aria-hidden="true">{i + 1}</span>
                    <span className="rank-name">{e.emotion}</span>
                    <span className="rank-pnl">
                      {formatCurrency(e.total_pnl)}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="muted">No emotion data yet. Start journaling to see this chart.</p>
          )}
        </section>

        {/* Rule-based insights reveal widget */}
        <section className="card">
          <div className="card-head">
            <h3 className="card-head__title">Rule-Based Insights</h3>
            <span className="card-head__count">
              {insightStatus?.unlimited ? 'Unlimited' : `${insightStatus?.used ?? 0}/${insightStatus?.limit ?? 3} used`}
            </span>
          </div>
          <div className="insight-panel__list">
            {insights.slice(0, 3).map((ins, i) => {
              const isRevealed = i < (insightStatus?.used ?? 0) || insightStatus?.unlimited;
              return (
                <div key={ins.id || i} className="insight-panel__item">
                  <div className="insight-panel__meta">Insight {i + 1}</div>
                  {isRevealed ? (
                    <div className="text-sm">{ins.text}</div>
                  ) : (
                    <div className="text-sm text-muted">🔒 Insight tertutup — tekan “Lihat insight berikutnya” untuk membuka.</div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="insight-actions">
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={revealInsight}
              disabled={revealing || (insightStatus && !insightStatus.unlimited && (insightStatus.used ?? 0) >= (insightStatus.limit ?? 3))}
            >
              {revealing ? 'Mereveal…' : (insightStatus?.unlimited ? 'Lihat semua insight' : 'Lihat insight berikutnya')}
            </button>
            {!insightStatus?.unlimited && (insightStatus?.used ?? 0) >= (insightStatus?.limit ?? 3) && (
              <p className="muted text-xs">
                Batas mingguan tercapai. Upgrade ke Pro untuk reveal unlimited, atau tunggu reset.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}