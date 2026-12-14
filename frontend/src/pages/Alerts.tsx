import { useState, useEffect } from 'react';
import { api } from '@/utils/api';

export default function Alerts() {
  const [rules, setRules] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = async () => {
    try {
      setError(null);
      const [rulesRes, historyRes] = await Promise.all([
        api.get('/alerts/rules'),
        api.get('/alerts/history')
      ]);
      setRules(rulesRes || []);
      setHistory(historyRes || []);
    } catch (e) {
      setError(e.message || 'Gagal memuat alert');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateDefault = async () => {
    try {
      await api.post('/alerts/rules', {
        type: 'daily_drawdown',
        condition_json: { daily_loss_limit: 4 }
      });
      await fetchAll();
    } catch (e) {
      setError(e.message || 'Gagal membuat rule');
    }
  };

  const [newAlertType, setNewAlertType] = useState('daily_drawdown');
  const [newAlertValue, setNewAlertValue] = useState('4');
  const [newAlertDirection, setNewAlertDirection] = useState('above');

  const handleCreateCustom = async () => {
    try {
      const type = newAlertType;
      let condition_json = {};
      if (type === 'daily_drawdown') {
        condition_json = { daily_loss_limit: Number(newAlertValue) };
      } else if (type === 'target_profit') {
        condition_json = { target_profit: Number(newAlertValue) };
      } else if (type === 'max_drawdown') {
        condition_json = { max_drawdown_limit: Number(newAlertValue) };
      } else if (type === 'price') {
        condition_json = { price: Number(newAlertValue), direction: newAlertDirection };
      } else if (type === 'account') {
        condition_json = { metric: 'below', threshold: Number(newAlertValue) };
      } else if (type === 'prop_firm') {
        condition_json = { max_daily_loss: Number(newAlertValue) };
      } else {
        condition_json = { daily_loss_limit: Number(newAlertValue) };
      }
      await api.post('/alerts/rules', { type, condition_json });
      await fetchAll();
    } catch (e) {
      setError(e.message || 'Gagal membuat rule');
    }
  };

  const ALERT_TYPE_OPTIONS = [
    { value: 'trade_close', label: 'Trade Close' },
    { value: 'daily_drawdown', label: 'Daily Drawdown' },
    { value: 'target_profit', label: 'Target Profit' },
    { value: 'max_drawdown', label: 'Max Drawdown' },
    { value: 'session_start', label: 'Session Start' },
    { value: 'session_end', label: 'Session End' },
    { value: 'price', label: 'Price Alert' },
    { value: 'account', label: 'Account Balance' },
    { value: 'prop_firm', label: 'Prop Firm Risk' }
  ];

  if (loading) {
    return <div className="loader">Loading alerts...</div>;
  }

  return (
    <div className="dashboard-layout">
      <main className="dashboard-main">
        <button type="button" onClick={() => window.history.back()} className="back-btn">← Back</button>

        <div className="mb-6">
          <h1 className="text-2xl font-weight-bold mb-2">Alert Risiko</h1>
          <p className="color-text-muted">
            Alert otomatis saat drawdown harian melewati batas. Fire sekali per hari (dedupe).
          </p>
          <div className="mt-4 flex gap-2 flex-wrap">
            <select
              value={newAlertType}
              onChange={(e) => setNewAlertType(e.target.value)}
              className="btn btn--sm"
            >
              {ALERT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {(newAlertType === 'price') && (
              <select
                value={newAlertDirection}
                onChange={(e) => setNewAlertDirection(e.target.value)}
                className="btn btn--sm"
              >
                <option value="above">Above</option>
                <option value="below">Below</option>
              </select>
            )}
            <input
              type="number"
              value={newAlertValue}
              onChange={(e) => setNewAlertValue(e.target.value)}
              placeholder="Nilai"
              className="input input--sm input--fixed"
            />
            <button type="button" onClick={handleCreateCustom} className="btn-primary">
              + Buat Rule
            </button>
            <button type="button" onClick={handleCreateDefault} className="btn btn--sm">
              + Default 4%
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 text-danger">{error}</div>
        )}

        <section className="mb-6">
          <h2 className="section-title section-title--md">Rule Aktif ({rules.length})</h2>
          {rules.length === 0 ? (
            <p className="color-text-muted">Belum ada rule. Klik tombol di atas untuk default.</p>
          ) : (
            <ul className="list-none">
              {rules.map((rule) => (
                <li
                  key={rule.id}
                  className="card mb-2 row-between"
                >
                  <div>
                    <div className="font-weight-bold">{rule.rule_type}</div>
                    <div className="color-text-muted text-xs">
                      Limit: {rule.condition_json?.daily_loss_limit ?? rule.limit_value}% / {rule.condition_json?.period || 'daily'}
                    </div>
                  </div>
                  <span className={`badge ${rule.is_active ? 'badge-success' : ''}`}>
                    {rule.is_active ? 'Active' : 'Inactive'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="section-title section-title--md">Riwayat Alert ({history.length})</h2>
          {history.length === 0 ? (
            <p className="color-text-muted">Belum ada alert.</p>
          ) : (
            <ul className="list-none">
              {history.map((alert) => (
                <li key={alert.id} className="card mb-2">
                  <div className="flex gap-2 mb-2 align-center">
                    <span className={`badge badge-${alert.severity === 'critical' ? 'danger' : 'warning'}`}>
                      {alert.severity || 'warning'}
                    </span>
                    <span className="color-text-muted text-xs">
                      {new Date(alert.created_at).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div>{alert.message}</div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
