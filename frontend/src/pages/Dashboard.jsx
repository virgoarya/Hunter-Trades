import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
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
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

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
      .then((data) => { if (!cancelled) { setJournals(Array.isArray(data) ? data : []); setLoading(false); } })
      .catch(() => { if (!cancelled) setLoading(false); });

    api.get('/subscription/status')
      .then((data) => { if (!cancelled) setSubscription(data); })
      .catch(() => {});

    api.get('/analytics/overview')
      .then((data) => { if (!cancelled) setStats(data?.summary || null); })
      .catch(() => {});

    return () => { cancelled = true; };
  }, []);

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
    const hrs = Math.floor((now - d) / (1000 * 60 * 60));
    if (hrs < 1) return 'less than an hour ago';
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days === 1) return 'yesterday';
    return `${days}d ago`;
  };

  const currentTierName = tier?.current_tier?.name || 'Novice Hunter';
  const nextTierName = tier?.next_tier?.name || 'Next Tier';
  const points = Number(tier?.points?.total ?? 0);
  const winningTrades = Number(stats?.winning_trades ?? 0);
  const losingTrades = Number(stats?.losing_trades ?? 0);
  const totalPnl = Number(stats?.total_pnl ?? 0);
  const winRate = stats?.win_rate || '0%';
  const nextTierPoints = Number(tier?.next_tier?.minPoints ?? 0);
  const currentTierPoints = Number(tier?.current_tier?.minPoints ?? 0);
  const progressRaw = tier?.progress?.percentage;
  const progress = typeof progressRaw === 'number'
    ? Math.max(0, Math.min(100, progressRaw))
    : nextTierPoints > currentTierPoints
      ? Math.max(0, Math.min(100, ((points - currentTierPoints) / (nextTierPoints - currentTierPoints)) * 100))
      : 0;

  const isActive = Boolean(subscription?.is_active || subscription?.subscription_status === 'active' || subscription?.status === 'active');
  const activePlan = subscription?.subscription_plan || (isActive ? 'pro' : '—');
  const totalTrades = Number(stats?.total_trades ?? 0);
  const initials = (user?.email || 'HT').slice(0, 2).toUpperCase();
  const firstName = user?.email ? user.email.split('@')[0] : 'Trader';

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <Link to="/dashboard" className="dashboard-brand" aria-label="HunterTrades Home">
          <span className="dashboard-brand-mark" aria-hidden="true">HT</span>
          <div className="dashboard-brand-text">
            <span className="dashboard-brand-name">HunterTrades</span>
            <span className="dashboard-brand-sub">Prop Trading Journal</span>
          </div>
        </Link>

        <nav className="dashboard-nav" aria-label="Main navigation">
          <Link to="/dashboard" className={location.pathname === '/dashboard' ? 'dashboard-nav-item active' : 'dashboard-nav-item'}>
            <span className="dashboard-nav-icon" aria-hidden="true">📊</span>
            <span>Dashboard</span>
          </Link>
          <Link to="/journal/new" className="dashboard-nav-item">
            <span className="dashboard-nav-icon" aria-hidden="true">➕</span>
            <span>New Journal</span>
          </Link>
          <Link to="/analytics" className="dashboard-nav-item">
            <span className="dashboard-nav-icon" aria-hidden="true">📈</span>
            <span>Analytics</span>
          </Link>
          <Link to="/risk" className="dashboard-nav-item">
            <span className="dashboard-nav-icon" aria-hidden="true">⚠️</span>
            <span>Risk</span>
          </Link>
          <Link to="/trading-plans" className="dashboard-nav-item">
            <span className="dashboard-nav-icon" aria-hidden="true">📋</span>
            <span>Trading Plans</span>
          </Link>
          <Link to="/tier" className="dashboard-nav-item">
            <span className="dashboard-nav-icon" aria-hidden="true">🏆</span>
            <span>Tier</span>
          </Link>
        </nav>

        <div className="dashboard-sidebar-card">
          <div className="dashboard-tier-head">
            <span className="dashboard-tier-name">{currentTierName}</span>
            <span className="dashboard-tier-pts">{points} pts</span>
          </div>
          <div className="tier-progress-wrapper">
            <div className="tier-progress-bar" style={{ width: `${progress}%` }} />
          </div>
          <p className="dashboard-tier-sub">
            {points >= nextTierPoints
              ? 'Max tier reached'
              : `${Math.max(0, nextTierPoints - points)} pts to ${nextTierName}`}
          </p>
        </div>

        <div className="dashboard-sidebar-actions">
          <Link to="/journal/new" className="btn btn-primary dashboard-cta">+ New Journal</Link>
        </div>

        <div className="dashboard-user">
          <div className="account-avatar" aria-hidden="true">{initials}</div>
          <div className="dashboard-user-meta">
            <span className="dashboard-user-email">{user?.email || 'HunterTrades Trader'}</span>
            <span className={`dashboard-user-plan ${isActive ? 'active' : ''}`}>
              {activePlan === '—' ? 'Non-subscribed' : activePlan + ' plan'}
            </span>
          </div>
          <button type="button" onClick={handleLogout} className="dashboard-user-logout" aria-label="Logout">Logout</button>
        </div>
      </aside>

      {/* Main */}
      <main className="dashboard-main">
        {/* Hero header */}
        <header className="dashboard-hero">
          <div className="dashboard-hero-content">
            <p className="dashboard-eyebrow">Dashboard</p>
            <h1 className="dashboard-hero-title">Halo, {firstName}</h1>
            <p className="dashboard-hero-sub">
              {journals.length} journals · {winningTrades}W / {losingTrades}L · {winRate} win rate
            </p>
          </div>
          <div className="dashboard-hero-actions">
            <Link to="/subscription" className={`btn ${isActive ? 'btn-outline' : 'btn-primary'}`}>
              {isActive ? 'Subscription' : 'Subscribe'}
            </Link>
            <Link to="/journal/new" className="btn btn-primary">+ New Journal</Link>
            <button type="button" onClick={handleLogout} className="btn btn-ghost">Logout</button>
          </div>
        </header>

        {/* KPI strip */}
        <div className="dashboard-kpi">
          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-icon" aria-hidden="true">📓</span>
              <span className="stat-label">Journals</span>
            </div>
            <div className="stat-value">{journals.length}</div>
            <div className="stat-sub">Total journal entries</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-icon" aria-hidden="true">⚔️</span>
              <span className="stat-label">W/L Trades</span>
            </div>
            <div className="stat-value">{winningTrades + losingTrades > 0 ? `${winningTrades}W · ${losingTrades}L` : '—'}</div>
            <div className="stat-sub">{totalTrades} total trades</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-icon" aria-hidden="true">🎯</span>
              <span className="stat-label">Win Rate</span>
            </div>
            <div className="stat-value">{winRate}</div>
            <div className="stat-sub">{winningTrades} wins / {losingTrades} losses</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-icon" aria-hidden="true">💰</span>
              <span className="stat-label">Net PnL</span>
            </div>
            <div className={`stat-value ${totalPnl >= 0 ? 'color-success' : 'color-danger'}`}>
              {formatCurrency(totalPnl)}
            </div>
            <div className="stat-sub">{totalPnl >= 0 ? 'Total profit' : 'Total loss'}</div>
          </div>
        </div>

        {/* Main grid */}
        <div className="dash-grid">
          {/* Recent journals */}
          <div className="card dash-main-card">
            <div className="card-head">
              <h3 className="card-head__title">Recent Journals</h3>
              <Link to="/analytics" className="btn btn-sm btn-outline">View Analytics</Link>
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
                    <span className={`journal-table__pos journal-table__pos--${(j.position || '').toLowerCase()}`}>
                      {j.position || '—'}
                    </span>
                    <span className="journal-table__date">{formatDate(j.created_at)}</span>
                    <span className={`journal-table__right ${j.pnl >= 0 ? 'positive' : 'negative'}`}>
                      {j.pnl >= 0 ? '+' : ''}{Number(j.pnl || 0).toFixed(2)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Side panel: tier + upgrade */}
          <div className="dash-side-panel">
            <div className="sidebar-card">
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
              <div className="card--warning">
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