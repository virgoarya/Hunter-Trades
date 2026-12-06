import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { api } from '@/utils/api';

const formatCurrency = (val) => {
  const n = Number(val) || 0;
  return `${n >= 0 ? '+' : '−'}${Math.abs(n).toLocaleString('id-ID', { maximumFractionDigits: 0 })}`;
};

const W = 320;
const H = 96;
const PAD = 10;

function buildCurve(rows) {
  const pts = [{ v: 0, label: 'start' }];
  [...rows]
    .filter((j) => j && j.created_at)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .forEach((j) => {
      const prev = pts[pts.length - 1].v;
      pts.push({ v: prev + (Number(j.pnl) || 0), label: j.symbol });
    });
  if (pts.length < 2) return { line: '', area: '', last: 0, min: 0, max: 0, hasData: false };

  const values = pts.map((p) => p.v);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = max - min || 1;
  const x = (i) => PAD + (i / (pts.length - 1)) * (W - PAD * 2);
  const y = (v) => H - PAD - ((v - min) / span) * (H - PAD * 2);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(pts.length - 1).toFixed(1)},${H - PAD} L${PAD},${H - PAD} Z`;
  return { line, area, last: values[values.length - 1], min, max, hasData: true };
}

export default function Dashboard() {
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [tier, setTier] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [stats, setStats] = useState(null);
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
  const curve = buildCurve(journals);

  const navItems = [
    ['/workspace', '🧭', 'Workspace'],
    ['/dashboard', '📊', 'Dashboard'],
    ['/journal/new', '➕', 'New Journal'],
    ['/analytics', '📈', 'Analytics'],
    ['/risk', '⚠️', 'Risk'],
    ['/trading-plans', '📋', 'Trading Plans'],
    ['/tier', '🏆', 'Tier'],
  ];

  return (
    <div className="dt-app">
      <header className="dt-topbar">
        <Link to="/dashboard" className="dt-brand" aria-label="HunterTrades Home">
          <span className="dt-brand-mark" aria-hidden="true">HT</span>
          <span className="dt-brand-name">HunterTrades</span>
        </Link>

        <nav className="dt-nav" aria-label="Main navigation">
          {navItems.map(([to, icon, label]) => (
            <Link key={to} to={to} className={location.pathname === to ? 'dt-nav-item active' : 'dt-nav-item'}>
              <span className="dt-nav-icon" aria-hidden="true">{icon}</span>
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="dt-account">
          <div className="dt-account-chip">
            <span className="account-avatar" aria-hidden="true">{initials}</span>
            <span className="dt-account-meta">
              <span className="dt-account-email">{user?.email || 'HunterTrades Trader'}</span>
              <span className={`dt-account-plan ${isActive ? 'active' : ''}`}>
                {activePlan === '—' ? 'Non-subscribed' : activePlan + ' plan'}
              </span>
            </span>
          </div>
          <Link to="/journal/new" className="btn btn-primary dt-cta">+ New Journal</Link>
          <button type="button" onClick={handleLogout} className="btn btn-ghost dt-logout">Logout</button>
        </div>
      </header>

      <main className="dt-main">
        {/* Hero section */}
        <section className="dt-hero" aria-labelledby="hero-title">
          <div className="dt-hero-left">
            <div className="dt-pnl">
              <span className="dt-pnl-label">Net PnL</span>
              <span className={`dt-pnl-value ${totalPnl >= 0 ? 'color-success' : 'color-danger'}`}>
                {formatCurrency(totalPnl)}
              </span>
            </div>

            <div className="dt-equity" role="img" aria-label={`Equity curve, final ${curve.hasData ? formatCurrency(curve.last) : 'no data'}`}>
              {curve.hasData ? (
                <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="dt-equity-svg">
                  <defs>
                    <linearGradient id="dt-equity-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={curve.area} fill="url(#dt-equity-grad)" />
                  <path d={curve.line} stroke="var(--color-primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <div className="dt-equity-empty">No equity data yet</div>
              )}
              <div className="dt-equity-meta">
                <span>{journals.filter(j => j && j.created_at).length} trades</span>
                <span className="dt-equity-last">{curve.hasData ? `Last ${curve.last >= 0 ? '+' : ''}${Number(curve.last).toFixed(2)}` : '—'}</span>
              </div>
            </div>
          </div>

          <div className="dt-hero-right">
            <h1 id="hero-title" className="dt-greeting">Halo, {firstName}</h1>
            <p className="dt-hero-sub">{journals.length} journals · {winningTrades}W / {losingTrades}L · {winRate} win rate</p>

            <div className="dt-hero-stats">
              <div className="dt-hstat">
                <span className="dt-hstat-label">Tier</span>
                <span className="dt-hstat-value">{currentTierName}</span>
              </div>
              <div className="dt-hstat">
                <span className="dt-hstat-label">Progress</span>
                <span className="dt-hstat-value">{Math.round(progress)}%</span>
              </div>
              <div className="dt-hstat">
                <span className="dt-hstat-label">Points</span>
                <span className="dt-hstat-value">{points} pts</span>
              </div>
            </div>

            <div className="dt-hero-actions">
              <Link to="/subscription" className={`btn ${isActive ? 'btn-outline' : 'btn-primary'}`}>
                {isActive ? 'Subscription' : 'Subscribe'}
              </Link>
              <Link to="/journal/new" className="btn btn-primary">+ New Journal</Link>
            </div>
          </div>
        </section>

        {/* KPI strip */}
        <section className="dt-kpi" aria-label="Key metrics">
          <div className="dt-kpi-item">
            <span className="dt-kpi-icon" aria-hidden="true">📓</span>
            <div>
              <span className="dt-kpi-value">{journals.length}</span>
              <span className="dt-kpi-label">Journals</span>
            </div>
          </div>
          <div className="dt-kpi-item">
            <span className="dt-kpi-icon" aria-hidden="true">⚔️</span>
            <div>
              <span className="dt-kpi-value">{winningTrades + losingTrades > 0 ? `${winningTrades}W · ${losingTrades}L` : '—'}</span>
              <span className="dt-kpi-label">W/L Trades</span>
            </div>
          </div>
          <div className="dt-kpi-item">
            <span className="dt-kpi-icon" aria-hidden="true">🎯</span>
            <div>
              <span className="dt-kpi-value">{winRate}</span>
              <span className="dt-kpi-label">Win Rate</span>
            </div>
          </div>
          <div className="dt-kpi-item">
            <span className="dt-kpi-icon" aria-hidden="true">💰</span>
            <div>
              <span className={`dt-kpi-value ${totalPnl >= 0 ? 'color-success' : 'color-danger'}`}>
                {formatCurrency(totalPnl)}
              </span>
              <span className="dt-kpi-label">Net PnL</span>
            </div>
          </div>
        </section>

        {/* Recent journals as cards */}
        <section className="dt-journals" aria-labelledby="journals-title">
          <div className="dt-section-head">
            <h2 id="journals-title" className="dt-section-title">Recent Journals</h2>
            <Link to="/analytics" className="btn btn-sm btn-outline">View Analytics</Link>
          </div>

          {loading ? (
            <div className="loader">Loading...</div>
          ) : journals.length === 0 ? (
            <div className="empty-state dt-empty">
              <div className="empty-icon">📊</div>
              <p>No journals yet. Start tracking your trades!</p>
              <Link to="/journal/new" className="btn btn-primary">Create your first journal</Link>
            </div>
          ) : (
            <div className="dt-journal-list">
              {journals.slice(0, 8).map((j) => (
                <Link key={j.id} to={`/journal/${j.id}`} className="dt-journal-card">
                  <div className="dt-journal-main">
                    <div className="dt-journal-symbol">
                      <span className="dt-journal-icon" aria-hidden="true">{j.position === 'LONG' ? '📈' : '📉'}</span>
                      <span className="dt-journal-sym">{j.symbol}</span>
                    </div>
                    <span className={`dt-journal-pos dt-journal-pos--${(j.position || '').toLowerCase()}`}>
                      {j.position || '—'}
                    </span>
                    <time className="dt-journal-date">{formatDate(j.created_at)}</time>
                  </div>
                  <span className={`dt-journal-pnl ${Number(j.pnl) >= 0 ? 'positive' : 'negative'}`}>
                    {Number(j.pnl) >= 0 ? '+' : ''}{Number(j.pnl || 0).toFixed(2)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Tier progress panel */}
        <section className="dt-tier" aria-labelledby="tier-title">
          <h2 id="tier-title" className="dt-section-title">Tier Progress</h2>
          <div className="dt-tier-card">
            <div className="dt-tier-top">
              <div className="dt-tier-info">
                <span className="dt-tier-name">{currentTierName}</span>
                <span className="dt-tier-points">{points} pts</span>
              </div>
              <div className="dt-tier-bar-wrap">
                <div className="dt-tier-bar" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <p className="dt-tier-sub">
              {points >= nextTierPoints
                ? `Anda di level ${currentTierName}.`
                : `Sisa ${Math.max(0, nextTierPoints - points)} poin ke ${nextTierName}.`}
            </p>
            {!isActive && (
              <Link to="/subscription" className="btn btn-primary dt-upgrade-btn">
                Upgrade to unlock AI reviews & analytics
              </Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
