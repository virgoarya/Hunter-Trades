import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';

export default function RiskDashboard() {
  const navigate = useNavigate();
  const [riskStats, setRiskStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = localStorage.getItem('ht_user')?.userId;
    if (userId) {
      api.get('/risk/stats?userId=' + userId)
        .then((data) => setRiskStats(data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const formatCurrency = (val) => {
    if (val === 0 || !val) return 'Rp 0';
    return val.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  if (loading) return <div className="card"><div className="loader">Loading risk dashboard...</div></div>;

  if (!riskStats) {
    return (
      <div className="dashboard-layout risk-layout">
        <div className="card">
          <div className="card-header">
            <h2>Risk Dashboard</h2>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/journal/new')}>+ New Journal with Risk</button>
          </div>
          <div className="text-center color-text-muted">
            <p>No journals found. Start tracking trades with risk management fields to see your risk profile here.</p>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/journal/new')}>+ New Journal</button>
          </div>
        </div>
      </div>
    );
  }

  const { total_trades, breaches, total_projected_pnl, avg_risk_pct, best_projected, worst_projected } = riskStats;
  const trendClass = total_projected_pnl >= 0 ? 'color-success' : 'color-danger';

  return (
    <div className="dashboard-layout risk-layout">
      <div className="card risk-card mb-6">
        <div className="card-header">
          <h2>Risk Dashboard</h2>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/journal/new')}>+ New Journal with Risk</button>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid grid-cols-2 gap-4">
          <div className="stat-card text-center">
            <div className="stat-value font-size-2xl">{total_trades}</div>
            <div className="stat-label">Total Trades</div>
          </div>
          <div className="stat-card text-center">
            <div className={`stat-value font-size-2xl color-warning`}>{breaches}</div>
            <div className="stat-label">Breach Detected</div>
          </div>
          <div className="stat-card text-center">
            <div className={`stat-value font-size-2xl ${trendClass}`}>{formatCurrency(total_projected_pnl)}</div>
            <div className="stat-label">Total Projected PnL</div>
          </div>
          <div className="stat-card text-center">
            <div className="stat-value font-size-2xl">{avg_risk_pct.toFixed(2)}%</div>
            <div className="stat-label">Avg Risk %</div>
          </div>
        </div>

        {/* Risk Chart Section */}
        <div className="card risk-card mb-6">
          <h3 className="section-title">Risk Breakdown</h3>

          <div className="grid gap-4">
            <div className="bg-surface-2 border border-radius-md p-4">
              <div className="text-sm color-text-muted mb-2">Best Projected Trade</div>
              <div className={`font-size-xl font-weight-bold color-success`}>
                {formatCurrency(best_projected)}
              </div>
            </div>
            <div className="bg-surface-2 border border-radius-md p-4">
              <div className="text-sm color-text-muted mb-2">Worst Projected Trade</div>
              <div className={`font-size-xl font-weight-bold color-danger`}>
                {formatCurrency(worst_projected)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}