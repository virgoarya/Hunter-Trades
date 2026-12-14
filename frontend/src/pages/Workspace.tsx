import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/utils/api';
import './Workspace.css';
import { CONTINUE_ITEMS, APP_CATEGORIES, WHATS_NEW } from '@/config/workspaceApps';

import {
  LayoutDashboard, BookOpenText, Wallet, FileText, TrendingUp, Bell,
  History, Sparkles, Coins, Calculator, Rss, Compass, Trophy, Star,
  Users, Megaphone, ChevronRight, Crown, Search, Home, CandlestickChart
} from 'lucide-react';

const ICONS = {
  home: Home,
  dashboard: LayoutDashboard,
  journal: BookOpenText,
  reports: FileText,
  accounts: Wallet,
  trade: TrendingUp,
  charts: CandlestickChart,
  community: Users,
  alerts: Bell,
  backtest: History,
  ai: Sparkles,
  crypto: Coins,
  calculator: Calculator,
  feed: Rss,
  discover: Compass,
  compete: Trophy,
  reviews: Star,
  megaphone: Megaphone,
  chevron: ChevronRight,
  search: Search,
  crown: Crown,
};

function Icon({ name, size = 18, className = '' }: { name: string; size?: number; className?: string }) {
  const Cmp = ICONS[name as keyof typeof ICONS] || ICONS.dashboard;
  return <Cmp size={size} className={className} aria-hidden="true" />;
}

export default function Workspace() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    api.get('/auth/me').then(setUser).catch(() => {});
  }, []);

  const firstName = user?.email ? user.email.split('@')[0] : 'Trader';

  return (
    <div className="ws-content-inner">
      <section className="ws-hero">
        <h1 className="ws-hero-title">Halo, <span className="ws-hero-name">{firstName}</span></h1>
        <p className="ws-hero-sub">Lanjutkan dari yang terakhir atau buka aplikasi.</p>
        <div className="ws-quick-actions">
          <a className="ws-pill-action" href="https://huntertrades.app" target="_blank" rel="noreferrer">
            <span className="ws-pill-dot" /> Dapatkan aplikasi seluler
          </a>
          <a className="ws-pill-action" href="https://discord.gg/huntertrades" target="_blank" rel="noreferrer">
            <span className="ws-pill-dot" /> Gabung Discord kami
          </a>
        </div>
      </section>

      <section className="ws-section">
        <div className="ws-section-head">
          <h2 className="ws-section-title">Lanjutkan</h2>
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
          <h2 className="ws-section-title">Aplikasi Anda</h2>
        </div>
        <div className="ws-app-matrix">
          {APP_CATEGORIES.map((cat: any) => (
            <div key={cat.id} className="ws-app-row">
              <div className="ws-app-row-label">
                <span className="ws-app-row-icon"><Icon name={cat.icon} size={18} /></span>
                <span>{cat.label}</span>
              </div>
              <div className="ws-app-row-grid">
                {cat.apps.map((app: any) => {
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
                      {app.isComingSoon && <span className="ws-app-soon">Segera hadir</span>}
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
          <h2 className="ws-section-title">Yang baru</h2>
        </div>
        <Link to={WHATS_NEW.to} className="ws-news-banner">
          <div className="ws-news-left">
            <span className="ws-news-icon"><Icon name="megaphone" size={20} /></span>
            <div className="ws-news-body">
              <span className="ws-news-title">{WHATS_NEW.title}</span>
            </div>
          </div>
          <span className="ws-news-arrow"><Icon name="chevron" size={18} /></span>
        </Link>
      </section>
    </div>
  );
}