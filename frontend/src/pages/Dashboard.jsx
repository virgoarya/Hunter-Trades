import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';

const formatCurrency = (val) => {
  const n = Number(val) || 0;
  return `${n >= 0 ? '+' : '−'}${Math.abs(n).toLocaleString('id-ID', { maximumFractionDigits: 0 })}`;
};

export default function Dashboard() {
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [tier, setTier] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    api.get('/auth/me')
      .then((me) => {
        if (cancelled) return;
        setUser(me);
        if (me?.id) {
          api.get('/tiers/' + me.id)
            .then((data) => setTier(data))
            .catch(() => {});
        }
      })
      .catch(() => {});

    api.get('/journals')
      .then((data) => { if (!cancelled) setJournals(Array.isArray(data) ? data : []); })
      .catch(() => {});

    api.get('/subscription/status')
      .then((data) => { if (!cancelled) setSubscription(data); })
      .catch(() => {});

    return () => { cancelled = true; };
  }, []);

  const handleNewJournal = () => navigate('/journal/new');
  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch (e) { /* ignore */ }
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
  const losingTrades = Number(tier?.stats?.losing_trades ?? 0);
  const totalPnl = Number(tier?.stats?.total_pnl ?? 0);
  const winRate = tier?.stats?.win_rate ?? 0;
  const nextTierPoints = Number(tier?.next_tier?.minPoints ?? tier?.next_tier?.min_points ?? tier?.next_tier_points ?? 0);
  const currentTierPoints = Number(tier?.current_tier?.minPoints ?? tier?.current_tier?.min_points ?? 0);
  const progressRaw = tier?.progress?.percentage ?? tier?.progress?.progress_percent ?? tier?.progress?.progressPercent;
  const progress = typeof progressRaw === 'number'
    ? Math.max(0, Math.min(100, progressRaw))
    : nextTierPoints > currentTierPoints
      ? Math.max(0, Math.min(100, ((points - currentTierPoints) / (nextTierPoints - currentTierPoints)) * 100))
      : 0;

  const isActive = Boolean(subscription?.is_active || subscription?.subscription_status === 'active' || subscription?.status === 'active');
  const activePlan = subscription?.subscription_plan || (isActive ? 'pro' : '—');

  const initials = (user?.email || 'HT').slice(0, 2).toUpperCase();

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
            <div className="tier-progress-bar" style={{ width: `${progress}%` }} />
            <div className="tier-progress-label">
              <span>{points} pts</span>
              <span>{points >= nextTierPoints ? 'Max Tier' : `Next: ${nextTierName}`}</span>
            </div>
          </div>

          <div className="sidebar-card mt-4">
            <h3 className="section-title">Overview</h3>
            <div className="notification-row">
              <span>Win Rate:</span>
              <span className="font-weight-semibold">{winRate || '—'}</span>
            </div>
            <div className="notification-row">
              <span>Total PnL:</span>
              <span className={`font-weight-semibold ${totalPnl >= 0 ? 'color-success' : 'color-danger'}`}>
                {formatCurrency(totalPnl)}
              </span>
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
        {/* Account header */}
        <header className="card account-header">
          <div className="account-identity">
            <div className="account-avatar" aria-hidden="true">{initials}</div>
            <div className="account-meta">
              <h1 className="account-title">
                {user?.email || 'HunterTrades Trader'}
                {user?.role === 'admin' && <span className="color-warning font-weight-medium"> (Admin)</span>}
              </h1>
              <p className="account-sub">
                {activePlan === '—' ? 'Non-subscribed' : activePlan + ' plan · '}
                {isActive ? 'active' : 'trial/inactive'}
              </p>
            </div>
          </div>
          <div className="account-actions">
            <Link to="/journal/new" className="btn btn-primary">+ New Journal</Link>
            <Link to="/subscription" className={isActive ? 'btn btn-outline' : 'btn btn-primary'}>
              {isActive ? 'Subscription' : 'Subscribe'}
            </Link>
            <button type="button" onClick={handleLogout} className="btn btn-ghost">Logout</button>
          </div>
        </header>

        {/* KPI strip */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{journals.length}</div>
            <div className="stat-label">Journals</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{winningTrades + losingTrades > 0 ? `${winningTrades}W · ${losingTrades}L` : '—'}</div>
            <div className="stat-label">W/L Trades</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{winRate ? `${winRate}%` : '—'}</div>
            <div className="stat-label">Win Rate</div>
          </div>
          <div className="stat-card">
            <div className={`stat-value ${totalPnl >= 0 ? 'color-success' : 'color-danger'}`}>
              {formatCurrency(totalPnl)}
            </div>
            <div className="stat-label">Net PnL</div>
          </div>
        </div>

        {/* Tier progress + recent journals */}
        <div className="dash-grid">
          {/* Recent journals */}
          <div className="card dash-main-card">
            <div className="card-head">
              <h3 className="card-head__title">Recent Journals</h3>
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
              <div className="journal-table">
                <div className="journal-table__head">
                  <span>Symbol</span>
                  <span>Pos</span>
                  <span>Date</span>
                  <span className="journal-table__right">PnL</span>
                </div>
                {journals.slice(0, 8).map((j) => (
                  <Link
                    key={j.id}
                    to={`/journal/${j.id}`}
                    className="journal-table__row"
                  >
                    <span className="journal-table__symbol">{j.symbol}</span>
                    <span className="journal-table__pos">{j.position}</span>
                    <span className="journal-table__date">{formatDate(j.created_at)}</span>
                    <span className={`journal-table__right ${j.pnl >= 0 ? 'positive' : 'negative'}`}>
                      {j.pnl >= 0 ? '+' : ''}{j.pnl.toFixed(2)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Side panel: tier + next tier progress */}
          <div className="dash-side-panel">
            <div className="card sidebar-card">
              <h3 className="section-title">Tier Progress</h3>
              <div className="tier-progress-wrapper">
                <div className="tier-progress-bar" style={{ width: `${progress}%` }} />
                <div className="tier-progress-label">
                  <span>{points} pts</span>
                  <span>{points >= nextTierPoints ? 'Max Tier' : `${points - currentTierPoints}/${nextTierPoints - currentTierPoints}`}</span>
                </div>
              </div>
              <p className="text-sm color-text-muted mt-2">
                {points >= nextTierPoints
                  ? `Anda di level ${currentTierName}.`
                  : `Sisa ${Math.max(0, nextTierPoints - points)} poin ke ${nextTierName}.`}
              </p>
            </div>

            {!isActive && (
              <div className="card card--warning">
                <h3 className="section-title">Upgrade Needed</h3>
                <p className="text-sm color-text-muted">
                  Unlock unlimited AI reviews & advanced analytics by upgrading.
                </p>
                <Link to="/subscription" className="btn btn-primary btn-sm mt-2">Upgrade Now</Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}