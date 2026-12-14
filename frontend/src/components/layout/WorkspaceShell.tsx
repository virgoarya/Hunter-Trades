import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from './Sidebar';
import '../../pages/Workspace.css';
import CommandPalette from '../ui/CommandPalette';
import { MODULE_SWITCHERS } from '../../config/workspaceApps';
import { Bell, Search, TrendingUp, BookOpenText, Users } from 'lucide-react';

const SWITCHER_ICONS: Record<string, any> = {
  trade: TrendingUp,
  journal: BookOpenText,
  community: Users,
};

export default function WorkspaceShell() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  // Global Ctrl/Cmd+K so the palette can be opened from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const clock = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(now);

  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : 'HT';
  return (
    <div className="ws-shell">
      <Sidebar mobileNavOpen={mobileNavOpen} />

      <div className="ws-main-wrap">
        <header className="ws-header">
          <div className="ws-header-left">
            <button
              type="button"
              className="ws-mobile-toggle"
              aria-label="Open menu"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
            >
              <span />
              <span />
              <span />
            </button>
            <Link to="/app" className="ws-header-brand">
              <span className="ws-header-logo">HT</span>
              <span className="ws-header-name">HunterTrades</span>
            </Link>

          <nav className="ws-switchers" aria-label="Modules">
            {MODULE_SWITCHERS.map((m: any) => {
              const active = location.pathname === m.to || location.pathname.startsWith(m.to + '/');
              const SwIcon = SWITCHER_ICONS[m.id];
              return (
                <Link key={m.id} to={m.to} className={`ws-switcher ${active ? 'active' : ''}`}>
                  {SwIcon && <SwIcon size={15} />}
                  {m.label}
                </Link>
              );
            })}
          </nav>
          </div>

          <div className="ws-header-right">
            <button
              type="button"
              className="ws-search-pill"
              onClick={() => setPaletteOpen(true)}
            >
              <Search size={15} />
              <span className="ws-search-text">Cari</span>
              <kbd className="ws-kbd">Ctrl K</kbd>
            </button>

            <span className="ws-timer-pill" title="Waktu Jakarta">
              🇮🇩 Jakarta · {clock}
            </span>

            <button type="button" className="ws-icon-btn" aria-label="Notifications">
              <Bell size={18} />
            </button>

            <button
              type="button"
              className="ws-avatar"
              aria-label="Keluar"
              title="Keluar"
              onClick={() => {
                logout();
                navigate('/', { replace: true });
              }}
            >
              {initials}
            </button>
          </div>
        </header>

        <main className="ws-content">
          <Outlet />
        </main>
      </div>

      {paletteOpen && (
        <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
      )}

      <Link to="/app/reports" className="ws-fab" aria-label="Wave AI">
        <span className="ws-fab-mark" aria-hidden="true">HT</span>
        <span className="ws-fab-dot" aria-hidden="true" />
      </Link>
    </div>
  );
}