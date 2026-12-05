import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';

export default function Dashboard() {
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [tier, setTier] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('ht_token');
    if (token) {
      try {
        const userData = JSON.parse(localStorage.getItem('ht_user') || '{}');
        setUser(userData);
      } catch (e) {
        localStorage.removeItem('ht_token');
        localStorage.removeItem('ht_user');
      }
    }

    const userId = user?.id;

    const requests = [
      api.get('/journals').then((data) => setJournals(Array.isArray(data) ? data : [])).catch(() => {}),
      api.get('/subscription/status').then((data) => setSubscription(data)).catch(() => {})
    ];

    if (userId) {
      requests.push(api.get('/tiers/' + userId).then((data) => setTier(data)).catch(() => {}));
    }

    Promise.all(requests).finally(() => setLoading(false));
  }, []);

  const handleNewJournal = () => navigate('/journal/new');
  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('ht_token');
    localStorage.removeItem('ht_user');
    navigate('/login');
  };

  const formatDate = (date) => {
    if (!date) return '—';
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const hrs = Math.floor(diff / (1000 * 60 * 60));
    if (hrs < 1) return 'less than an hour ago';
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days === 1) return 'yesterday';
    return `${days}d ago`;
  };

  const currentTierName = tier?.current_tier?.name || 'Novice Hunter';
  const nextTierName = tier?.next_tier?.name || 'Next Tier';
  const points = Number(tier?.points?.total ?? tier?.points?.current ?? tier?.points?.total_points ?? 0);
  const winningTrades = Number(tier?.stats?.winning_trades ?? 0);
  const totalPnl = Number(tier?.stats?.total_pnl ?? 0);
  const nextTierPoints = Number(tier?.next_tier?.minPoints ?? tier?.next_tier?.min_points ?? tier?.next_tier_points ?? 0);
  const currentTierPoints = Number(tier?.current_tier?.minPoints ?? tier?.current_tier?.min_points ?? 0);
  const progressRaw = tier?.progress?.percentage ?? tier?.progress?.progress_percent ?? tier?.progress?.progressPercent;
  const progress = typeof progressRaw === 'number'
    ? Math.max(0, Math.min(100, progressRaw))
    : nextTierPoints > currentTierPoints
      ? Math.max(0, Math.min(100, ((points - currentTierPoints) / (nextTierPoints - currentTierPoints)) * 100))
      : 0;

  const isActive = Boolean(subscription?.is_active || subscription?.subscription_status === 'active' || subscription?.status === 'active');

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="card sidebar-card">
          <div className="tier-badges">
            <div className={`tier-badge ${tier?.current_tier?.level === 0 ? 'active' : ''}`}>
              <div className="badge-icon">🥉</div>
              <span className="badge-name">Bronze</span>
            </div>
            <div className={`tier-badge ${tier?.current_tier?.level === 1 ? 'active' : ''}`}>
              <div className="badge-icon">🥈</div>
              <span className="badge-name">Silver</span>
            </div>
            <div className={`tier-badge ${tier?.current_tier?.level === 2 ? 'active' : ''}`}>
              <div className="badge-icon">🥇</div>
              <span className="badge-name">Gold</span>
            </div>
            <div className={`tier-badge ${tier?.current_tier?.level === 3 ? 'active' : ''}`}>
              <div className="badge-icon">💎</div>
              <span className="badge-name">Diamond</span>
            </div>
            <div className={`tier-badge ${tier?.current_tier?.level === 4 ? 'active' : ''}`}>
              <div className="badge-icon">👑</div>
              <span className="badge-name">Apex</span>
            </div>
          </div>

          <div className="tier-progress-wrapper mt-2">
            <div
              className="tier-progress-bar"
              style={{ width: `${progress}%` }}
            />
            <div className="tier-progress-label">
              <span>{points} pts</span>
              <span>{points >= nextTierPoints ? 'Max Tier' : `Next: ${nextTierName}`}</span>
            </div>
          </div>

          <div className="sidebar-card mt-4">
            <h3 className="section-title">Overview</h3>
            <div className="notification-row">
              <span>Win Rate:</span>
              <span className="font-weight-semibold">{tier?.stats?.win_rate || '—'}</span>
            </div>
            <div className="notification-row">
              <span>Total PnL:</span>
              <span className="font-weight-semibold">{tier?.stats?.total_pnl?.toFixed(2) || '—'}</span>
            </div>
          </div>
        </div>

        <div className="card sidebar-card mt-4">
          <h3 className="section-title">Quick Actions</h3>
          <div className="btn-group">
            <Link to="/journal/new" className="btn btn-primary">+ New Journal</Link>
            <Link to="/tier" className="btn btn-secondary">View Tier</Link>
            <Link to="/analytics" className="btn btn-outline">Analytics</Link>
            <Link to="/risk" className="btn btn-outline">Risk Dashboard</Link>
            <Link to="/trading-plans" className="btn btn-outline">Trading Plans</Link>
          </div>
        </div>

        <div className="card sidebar-card mt-4">
          <h3 className="section-title">Notifications</h3>
          {notifications.length === 0 ? (
            <p className="text-sm color-text-muted">No notifications</p>
          ) : (
            <ul className="notification-row list-none p-0">
              {notifications.slice(0, 5).map((n, i) => (
                <li key={i} className="notification-row">
                  <span>🔔</span>
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* Main */}
      <main className="dashboard-main">
        <header className="card detail-card">
          <div className="detail-header">
            <div>
              <h1 className="font-size-2xl font-weight-bold mb-2">
                HunterTrades Journal
              </h1>
              <p className="color-text-muted font-size-sm">
                Welcome back, {user?.username || 'Trader'}!
                {user?.role === 'admin' && <span className="color-warning font-weight-medium"> (Admin)</span>}
              </p>
            </div>
            <div className="btn-group">
              <Link to="/journal/new" className="btn btn-primary">+ New Journal</Link>
              {user?.role === 'admin' && <Link to="/admin" className="btn btn-outline">Admin</Link>}
              <Link to="/subscription" className="btn btn-outline">{isActive ? 'Subscription' : 'Subscribe'}</Link>
              <button type="button" onClick={handleLogout} className="btn btn-ghost">Logout</button>
            </div>
          </div>
        </header>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{journals.length}</div>
            <div className="stat-label">Journals</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{winningTrades}</div>
            <div className="stat-label">Winning Trades</div>
          </div>
          <div className="stat-card">
            <div className={`stat-value ${totalPnl >= 0 ? 'color-success' : 'color-danger'}`}>
              {totalPnl.toFixed(2)}
            </div>
            <div className="stat-label">Total PnL</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{tier?.current_tier?.name || 'Novice'}</div>
            <div className="stat-label">Current Tier</div>
          </div>
        </div>

        {/* Recent journals */}
        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-size-lg font-weight-semibold">Recent Journals</h2>
            <Link to="/journal/new" className="btn btn-sm btn-primary">+ New</Link>
          </div>

          {loading ? (
            <div className="loader">Loading...</div>
          ) : journals.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📊</div>
              <p>No journals yet. Start tracking your trades!</p>
              <Link to="/journal/new" className="btn btn-primary">Create your first journal</Link>
            </div>
          ) : (
            <div className="scrollable-list">
              {journals.slice(0, 6).map((j) => (
                <Link
                  key={j.id}
                  to={`/journal/${j.id}`}
                  className="stagger-list journal-item"
                >
                  <div className="item-icon">📈</div>
                  <div className="item-content">
                    <div className="item-title">{j.symbol} · {j.position}</div>
                    <div className="item-date">{formatDate(j.created_at)}</div>
                  </div>
                  <div className="item-pnl">
                    <span className={j.pnl >= 0 ? 'positive' : 'negative'}>
                      {j.pnl >= 0 ? '+' : ''}{j.pnl.toFixed(2)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Subscription banner */}
        {!isActive && (
          <div className="card card--warning mt-6">
            <div className="row-between gap-4">
              <div className="row-start gap-3">
                <span className="icon-lg" aria-hidden="true">💰</span>
                <div className="min-w-0">
                  <h3 className="text-sm font-weight-semibold mb-2">Next Tier Unlocked</h3>
                  <p className="text-sm color-text-muted">
                    Upgrade to Premium for unlimited AI reviews & advanced analytics
                  </p>
                </div>
              </div>
              <Link to="/subscription" className="btn btn-primary">Upgrade Now</Link>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation (Windows 11 Taskbar style) */}

    </div>
  );
}
