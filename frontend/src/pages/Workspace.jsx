import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';
import './Workspace.css';
import { NAV_ITEMS, NAV_BOTTOM, MODULE_SWITCHERS, CONTINUE_ITEMS, APP_CATEGORIES, WHATS_NEW } from '@/config/workspaceApps';

const ICONS = {
  home: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/></svg>,
  dashboard: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"/></svg>,
  journal: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2V4Z"/><path d="M6 18a2 2 0 0 1 2-2h11"/></svg>,
  accounts: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>,
  reports: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M4 19h16M7 16V9M12 16V5M17 16v-7"/></svg>,
  more: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M12 5v14M5 12h14"/></svg>,
  settings: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19 12a7 7 0 0 0-.1-1l2.1-1.6-1.5-2.6-2.4 1a7.2 7.2 0 0 0-1.7-1l-.3-2.6h-3l-.3 2.6a7.2 7.2 0 0 0-1.7 1l-2.4-1-1.5 2.6L5.1 11a7 7 0 0 0 0 2l-2.1 1.6 1.5 2.6 2.4-1c.5.4 1.1.8 1.7 1l.3 2.6h3l.3-2.6c.6-.2 1.2-.6 1.7-1l2.4 1 1.5-2.6L19.1 13c.1-.3.1-.7.1-1Z"/></svg>,
  trade: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="m3 17 6-6 4 4 7-8"/><path d="M14 7h6v6"/></svg>,
  community: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  charts: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-7"/></svg>,
  alerts: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M12 22a2 2 0 0 0 2-2H10a2 2 0 0 0 2 2Z"/><path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 2h16Z"/></svg>,
  backtest: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v5h5"/><path d="M12 7v5l3 3"/></svg>,
  ai: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M12 2 14 8l6 2-6 2-2 6-2-6-6-2 6-2 2-6Z"/></svg>,
  crypto: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><circle cx="12" cy="12" r="8"/><path d="M9 8h4a2 2 0 0 1 0 4H9V8Zm0 4h5a2 2 0 0 1 0 4H9v-4Z"/></svg>,
  calculator: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h.01M8 15h2M12 15h2M16 15h.01"/></svg>,
  feed: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M4 5h16M4 12h16M4 19h10"/></svg>,
  discover: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6 6-2Z"/></svg>,
  compete: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4Z"/><path d="M7 7H4a2 2 0 0 0 0 4h3M17 7h3a2 2 0 0 1 0 4h-3"/></svg>,
  reviews: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/></svg>,
  search: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>,
  bell: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M12 22a2 2 0 0 0 2-2H10a2 2 0 0 0 2 2Z"/><path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 2h16Z"/></svg>,
  clock: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>,
  chevron: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="m9 6 6 6-6 6"/></svg>,
  crown: (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M5 18h14v2H5v-2Zm0-3 1.2-8.2L10 11l2-7 2 7 3.8-4.2L19 15H5Z"/></svg>,
  megaphone: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="m3 11 14-5v12L3 13v-2Z"/><path d="M7 14v4l3 1v-4"/></svg>,
  arrow: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="m9 6 6 6-6 6"/></svg>,
};

function Icon({ name, size = 18, className = '' }) {
  const Cmp = ICONS[name] || ICONS.dashboard;
  return <Cmp width={size} height={size} className={className} aria-hidden="true" />;
}

function useSessionCountdown() {
  const [text, setText] = useState('18h 7m');
  useEffect(() => {
    const calc = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end - now);
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      setText(`${h}h ${m}m`);
    };
    calc();
    const t = setInterval(calc, 30000);
    return () => clearInterval(t);
  }, []);
  return text;
}
export default function Workspace() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [query, setQuery] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const countdown = useSessionCountdown();

  useEffect(() => {
    api.get('/auth/me').then(setUser).catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if (e.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { setMobileNavOpen(false); }, [location.pathname]);

  const allApps = useMemo(() => {
    const rows = [];
    for (const cat of APP_CATEGORIES) {
      for (const app of cat.apps) rows.push({ ...app, category: cat.label });
    }
    return rows;
  }, []);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allApps;
    return allApps.filter((a) => `${a.label} ${a.category}`.toLowerCase().includes(q));
  }, [allApps, query]);

  const firstName = user?.email ? user.email.split('@')[0] : 'Trader';
  const initial = (user?.email || 'T')[0].toUpperCase();

  const go = (to) => {
    setPaletteOpen(false);
    navigate(to);
  };

  return (
    <div className="ws-shell">
      <aside className={`ws-rail ${mobileNavOpen ? 'open' : ''}`}>
        <div className="ws-rail-top">
          <Link to="/workspace" className="ws-rail-brand" aria-label="HunterTrades home">
            <span className="ws-rail-brand-mark">HT</span>
          </Link>
          <nav className="ws-rail-nav" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active = item.to === '/workspace' ? location.pathname === '/workspace' : location.pathname === item.to;
              return (
                <Link key={item.id} to={item.to} className={`ws-rail-item ${active ? 'active' : ''}`}>
                  <span className="ws-rail-icon"><Icon name={item.icon} size={20} /></span>
                  <span className="ws-rail-label">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="ws-rail-bottom">
          <Link to="/subscription" className="ws-rail-upgrade">
            <span className="ws-rail-upgrade-icon"><Icon name="crown" size={16} /></span>
            <span className="ws-rail-label">Upgrade to Pro</span>
          </Link>
          {NAV_BOTTOM.map((item) => (
            <Link key={item.id} to={item.to} className="ws-rail-item">
              <span className="ws-rail-icon"><Icon name={item.icon} size={20} /></span>
              <span className="ws-rail-label">{item.label}</span>
            </Link>
          ))}
        </div>
      </aside>

      <div className="ws-main-wrap">
        <header className="ws-header">
          <div className="ws-header-left">
            <button type="button" className="ws-mobile-toggle" onClick={() => setMobileNavOpen((v) => !v)} aria-label="Open menu">
              <span /><span /><span />
            </button>
            <Link to="/workspace" className="ws-header-brand">
              <span className="ws-header-logo">HT</span>
              <span className="ws-header-name">HunterTrades</span>
            </Link>
            <nav className="ws-switchers" aria-label="Modules">
              {MODULE_SWITCHERS.map((m) => (
                <Link key={m.id} to={m.to} className={`ws-switcher ${location.pathname === m.to ? 'active' : ''}`}>
                  <Icon name={m.icon} size={15} />
                  <span>{m.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          <div className="ws-header-right">
            <button type="button" className="ws-search-pill" onClick={() => setPaletteOpen(true)}>
              <Icon name="search" size={15} />
              <span className="ws-search-text">Search</span>
              <span className="ws-kbd">Ctrl K</span>
            </button>
            <div className="ws-timer-pill" title="Session time remaining">
              <Icon name="clock" size={15} />
              <span>{countdown}</span>
              <span className="ws-timer-caret">▾</span>
            </div>
            <button type="button" className="ws-icon-btn" aria-label="Notifications" onClick={() => navigate('/alerts')}>
              <Icon name="bell" size={18} />
            </button>
            <button type="button" className="ws-avatar" onClick={() => navigate('/subscription')} aria-label="Profile">
              {initial}
            </button>
          </div>
        </header>

        <main className="ws-content">
          <div className="ws-content-inner">
            <section className="ws-hero">
              <p className="ws-eyebrow">WORKSPACE</p>
              <h1 className="ws-hero-title">Welcome back, <span className="ws-hero-name">{firstName}</span></h1>
              <p className="ws-hero-sub">Pick up where you left off or launch an application.</p>
              <div className="ws-quick-actions">
                <a className="ws-pill-action" href="https://huntertrades.app" target="_blank" rel="noreferrer">
                  <span className="ws-pill-dot" /> Get Mobile App
                </a>
                <a className="ws-pill-action" href="https://discord.gg/huntertrades" target="_blank" rel="noreferrer">
                  <span className="ws-pill-dot" /> Join our Discord
                </a>
              </div>
            </section>

            <section className="ws-section">
              <div className="ws-section-head">
                <h2 className="ws-section-title">Continue <span className="ws-section-title-id">/ Lanjutkan</span></h2>
              </div>
              <div className="ws-continue-grid">
                {CONTINUE_ITEMS.map((item) => (
                  <Link key={item.id} to={item.to} className="ws-continue-card">
                    <div className="ws-continue-icon"><Icon name={item.icon} size={20} /></div>
                    <div className="ws-continue-body">
                      <span className="ws-continue-cat">{item.category}</span>
                      <span className="ws-continue-title">{item.title}</span>
                    </div>
                    <span className="ws-continue-arrow"><Icon name="chevron" size={18} /></span>
                  </Link>
                ))}
              </div>
            </section>
            <section className="ws-section">
              <div className="ws-section-head">
                <h2 className="ws-section-title">Your Apps <span className="ws-section-title-id">/ Aplikasi Anda</span></h2>
              </div>
              <div className="ws-app-matrix">
                {APP_CATEGORIES.map((cat) => (
                  <div key={cat.id} className="ws-app-row">
                    <div className="ws-app-row-label">
                      <span className="ws-app-row-icon"><Icon name={cat.icon} size={18} /></span>
                      <span>{cat.label}</span>
                    </div>
                    <div className="ws-app-row-grid">
                      {cat.apps.map((app) => {
                        const inner = (
                          <>
                            <span className={`ws-app-tile ${app.isComingSoon ? 'is-soon' : ''}`}>
                              <Icon name={app.icon} size={22} />
                              {app.isPro && (
                                <span className="ws-pro-badge" aria-label="Pro">
                                  <Icon name="crown" size={10} />
                                </span>
                              )}
                            </span>
                            <span className="ws-app-name">{app.label}</span>
                            {app.isComingSoon && <span className="ws-app-soon">Coming soon</span>}
                          </>
                        );
                        return app.isComingSoon ? (
                          <div key={app.id} className="ws-app-item is-soon" aria-disabled="true">{inner}</div>
                        ) : (
                          <Link key={app.id} to={app.to} className="ws-app-item">{inner}</Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="ws-section">
              <div className="ws-section-head">
                <h2 className="ws-section-title">What's New <span className="ws-section-title-id">/ Yang baru</span></h2>
              </div>
              <Link to={WHATS_NEW.to} className="ws-news-banner">
                <div className="ws-news-left">
                  <span className="ws-news-icon"><Icon name="megaphone" size={20} /></span>
                  <div className="ws-news-body">
                    <span className="ws-news-label">{WHATS_NEW.label}</span>
                    <span className="ws-news-title">{WHATS_NEW.title}</span>
                  </div>
                </div>
                <span className="ws-news-arrow"><Icon name="arrow" size={18} /></span>
              </Link>
            </section>
          </div>
        </main>
      </div>

      <button type="button" className="ws-fab" aria-label="Assistant" onClick={() => setPaletteOpen(true)}>
        <span className="ws-fab-dot" />
        <Icon name="ai" size={20} />
      </button>

      {paletteOpen && (
        <div className="ws-palette-overlay" role="dialog" aria-modal="true" aria-label="Command palette" onMouseDown={(e) => { if (e.target === e.currentTarget) setPaletteOpen(false); }}>
          <div className="ws-palette">
            <div className="ws-palette-search">
              <Icon name="search" size={18} />
              <input
                autoFocus
                className="ws-palette-input"
                placeholder="Search apps..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredApps[0]) go(filteredApps[0].to);
                }}
              />
              <span className="ws-kbd">Esc</span>
            </div>
            <div className="ws-palette-list">
              {filteredApps.length === 0 ? (
                <div className="ws-palette-empty">No apps found.</div>
              ) : filteredApps.map((app) => (
                <button key={`${app.category}-${app.id}`} type="button" className="ws-palette-item" onClick={() => go(app.to)}>
                  <span className="ws-palette-item-icon"><Icon name={app.icon} size={16} /></span>
                  <span className="ws-palette-item-label">{app.label}</span>
                  <span className="ws-palette-item-cat">{app.category}</span>
                  {app.isPro && <span className="ws-palette-pro">PRO</span>}
                </button>
              ))}
            </div>
            <div className="ws-palette-foot">
              <span><kbd className="ws-kbd">↵</kbd> open</span>
              <span><kbd className="ws-kbd">Esc</kbd> close</span>
              <span><kbd className="ws-kbd">Ctrl</kbd> <kbd className="ws-kbd">K</kbd> toggle</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
