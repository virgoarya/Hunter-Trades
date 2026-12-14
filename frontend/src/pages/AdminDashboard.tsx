import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';

const ADMIN_TABS = [
  { id: 'env', label: 'Environment', icon: '⚙️' },
  { id: 'users', label: 'Users', icon: '👥' },
  { id: 'logs', label: 'Logs', icon: '📝' },
  { id: 'test', label: 'API Test', icon: '🧪' },
  { id: 'rules', label: 'Rules', icon: '📏' }
];

function RuleManagementTab() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ rule_type: '', limit_value: '', period: 'daily', is_active: true });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/admin/rules')
      .then((data) => setRules(data.rules || []))
      .catch((err) => setMsg(err.message || 'Failed to load rules'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/rules', {
        rule_type: form.rule_type,
        limit_value: Number(form.limit_value),
        period: form.period,
        is_active: form.is_active
      });
      setMsg('Rule created');
      setForm({ rule_type: '', limit_value: '', period: 'daily', is_active: true });
      const data = await api.get('/admin/rules');
      setRules(data.rules || []);
    } catch (err) {
      setMsg(err.message || 'Failed to create rule');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this rule?')) return;
    try {
      await api.delete(`/admin/rules/${id}`);
      setMsg('Rule deleted');
      const data = await api.get('/admin/rules');
      setRules(data.rules || []);
    } catch (err) {
      setMsg(err.message || 'Failed to delete rule');
    }
  };

  if (loading) return <div className="loader">Loading rules...</div>;

  return (
    <div className="admin-card">
      <div className="card-head">
        <h3 className="card-head__title">Prop Firm Rules</h3>
        <button type="button" className="btn btn-sm btn-primary" onClick={() => {}}>+ Add Rule</button>
      </div>
      {msg && <div className="admin-msg">{msg}</div>}
      <form onSubmit={handleSubmit} className="admin-form admin-form--stack">
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="rule-type">Rule type</label>
            <input id="rule-type" name="rule_type" className="form-input" placeholder="Rule type (e.g. MAX_DAILY_LOSS)" value={form.rule_type} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label htmlFor="rule-value">Limit value</label>
            <input id="rule-value" name="limit_value" className="form-input" type="number" placeholder="Limit value" value={form.limit_value} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label htmlFor="rule-period">Period</label>
            <select id="rule-period" name="period" className="form-input" value={form.period} onChange={handleChange}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div className="form-group checkbox-row">
            <label htmlFor="rule-active">
              <input id="rule-active" type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} /> Active
            </label>
          </div>
        </div>
        <div className="admin-actions">
          <button type="submit" className="btn btn-primary">Save Rule</button>
        </div>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Rule Type</th>
              <th scope="col">Limit</th>
              <th scope="col">Period</th>
              <th scope="col">Status</th>
              <th scope="col" className="right">Action</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((r) => (
              <tr key={r.id}>
                <td>{r.rule_type}</td>
                <td>{r.limit_value}</td>
                <td>{r.period}</td>
                <td>
                  <span className={`badge ${r.is_active ? 'badge--success' : 'badge--warning'}`}>
                    {r.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="right">
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(r.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {rules.length === 0 && <tr><td colSpan={5} className="muted center">No rules defined.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [configs, setConfigs] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('env');
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [testResult, setTestResult] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/admin/env')
      .then((data) => setConfigs(data.configs || {}))
      .catch((error) => alert(error.message || 'Failed to load admin settings'))
      .finally(() => setLoading(false));

    const pick = (d, key) => (Array.isArray(d) ? d : d[key] || []);
    api.get('/admin/users').then((d) => setUsers(pick(d, 'users'))).catch(() => setUsers([]));
    api.get('/admin/logs').then((d) => setLogs(pick(d, 'logs'))).catch(() => setLogs([]));
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    try {
      await api.put('/admin/env', { configs });
      alert('Environment configs saved.');
    } catch (error) {
      alert(error.data?.error || error.message || 'Failed to save');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete user? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(users.filter((u) => u.id !== userId));
    } catch (err) {
      alert(err.message || 'Failed to delete user');
    }
  };

  const runApiTest = async () => {
    setTestResult(null);
    const tests = [
      { name: 'Health Check', url: '/api/health', expected: 200 },
      { name: 'Auth Endpoint', url: '/api/auth/me', expected: 401 },
      { name: 'Journals List', url: '/api/journals', expected: 200 },
      { name: 'Subscription Status', url: '/api/subscription/status', expected: 200 },
      { name: 'Analytics Summary', url: '/api/analytics/summary', expected: 200 }
    ];

    const results = [];
    for (const test of tests) {
      try {
        const start = Date.now();
        const token = localStorage.getItem('ht_token') || 'demo';
        const res = await fetch(`/api${test.url}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const duration = Date.now() - start;
        results.push({ ...test, status: res.status, duration, ok: res.status === test.expected });
      } catch (err) {
        results.push({ ...test, error: err.message, ok: false });
      }
    }
    setTestResult(results);
  };

  if (loading) return <div className="loader">Loading admin dashboard...</div>;

  return (
    <div className="admin-shell">
      <div className="admin-shell__inner admin-layout">
        <aside className="admin-nav" aria-label="Admin sections">
          <div className="admin-brand">
            <div className="admin-brand__title">Dev Dashboard</div>
            <div className="admin-brand__sub">Developer Tools &amp; Admin Panel</div>
          </div>
          {ADMIN_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`admin-nav__item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              <span aria-hidden="true">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
          <Link to="/app/admin/deploy" className="admin-nav__item">
            <span aria-hidden="true">🚀</span>
            Deployment
          </Link>
        </aside>
        <main className="admin-main">
          <header className="admin-toolbar">
            <button type="button" onClick={() => navigate('/app/dashboard')} className="back-btn">← Back to App</button>
            <span className="admin-toolbar__meta">Admin console</span>
          </header>

          <div className="admin-panel">
            <div className="tabs" role="tablist" aria-label="Admin sections">
              {ADMIN_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`admin-tab-${tab.id}`}
                  aria-selected={activeTab === tab.id}
                  aria-controls={`admin-panel-${tab.id}`}
                  className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div
              id={`admin-panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`admin-tab-${activeTab}`}
              className="admin-panel__body"
            >

            {activeTab === 'env' && (
              <form onSubmit={handleSave}>
                <div className="admin-form">
                  {Object.entries(configs).map(([key, value]) => (
                    <div className="admin-row">
                      <label className="admin-key">{key}</label>
                      <input
                        className="admin-value"
                        name={key}
                        type="text"
                        value={String(value ?? '')}
                        onChange={(e) => setConfigs((c) => ({ ...c, [key]: e.target.value }))}
                      />
                    </div>
                  ))}
                </div>
                <div className="admin-actions mt-6">
                  <button type="button" className="btn btn-outline" onClick={() => window.location.reload()}>Reset</button>
                  <button type="submit" className="btn btn-primary">Save All</button>
                </div>
              </form>
            )}

            {activeTab === 'users' && (
              <div>
                <div className="admin-head">
                  <h3 className="admin-section-title">User Management ({users.length})</h3>
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => {}}>Refresh</button>
                </div>
                {users.length === 0 ? (
                  <p className="color-text-muted">No users found.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th scope="col">Discord ID</th>
                          <th scope="col">Email</th>
                          <th scope="col">Tier</th>
                          <th scope="col">Status</th>
                          <th scope="col" className="center">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id}>
                            <td><span className="font-mono">{u.discord_id?.substring(0, 12)}...</span></td>
                            <td>{u.email}</td>
                            <td><span className="badge badge-info">{TIERS[u.tier]?.name || 'Novice'}</span></td>
                            <td><span className={`badge ${u.subscription_status === 'active' ? 'badge-success' : 'badge-warning'}`}>{u.subscription_status}</span></td>
                            <td className="center">
                              <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteUser(u.id)}>Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'logs' && (
              <div>
                <div className="admin-head">
                  <h3 className="admin-section-title">System Logs</h3>
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => {}}>Clear</button>
                </div>
                <div className="log-console">
                  {logs.length === 0 ? (
                    <p className="color-text-muted">No recent logs.</p>
                  ) : (
                    <pre>
                      {logs.slice(0, 100).map((l) => (
                        <div key={l.id}>[{new Date(l.created_at).toISOString()}] {l.action}: {l.detail}</div>
                      ))}
                    </pre>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'test' && (
              <div>
                <div className="admin-head">
                  <h3 className="admin-section-title">API Endpoints Tester</h3>
                  <button type="button" className="btn btn-sm btn-primary" onClick={runApiTest}>Run Tests</button>
                </div>
                {testResult && (
                  <div className="admin-panel-box">
                    <table className="table">
                      <thead>
                        <tr>
                          <th scope="col">Name</th>
                          <th scope="col">URL</th>
                          <th scope="col" className="center">Status</th>
                          <th scope="col" className="right">Duration</th>
                        </tr>
                      </thead>
                      <tbody>
                        {testResult.map((t) => (
                          <tr key={t.name}>
                            <td>{t.name}</td>
                            <td><span className="font-mono">{t.url}</span></td>
                            <td className="center">
                              {t.error ? <span className="badge badge-danger">{t.error}</span> :
                              t.ok ? <span className="badge badge-success">{t.status}</span> :
                              <span className="badge badge-warning">{t.status}</span>}
                            </td>
                            <td className="right">
                              {t.duration ? `${t.duration}ms` : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {!testResult && (
                  <p className="color-text-muted text-sm">
                    Click "Run Tests" to test API endpoints.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'rules' && <RuleManagementTab />}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

const TIERS = [
  { level: 0, name: 'Novice', color: 'var(--color-bronze)' },
  { level: 1, name: 'Apprentice', color: 'var(--color-silver)' },
  { level: 2, name: 'Disciplined', color: 'var(--color-gold)' },
  { level: 3, name: 'Master', color: 'var(--color-diamond)' },
  { level: 4, name: 'Apex', color: 'var(--color-crown)' }
];
