// AppShell.jsx - Global 2-tier navigation shell (TopNavbar + LeftIconRail)
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

const S = ({ size = 16, children, className = '', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...rest}>
    {children}
  </svg>
);

const IconHome = (p) => <S {...p}><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/></S>;
const IconGraph = (p) => <S {...p}><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-7"/></S>;
const IconBook = (p) => <S {...p}><path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2V4Z"/><path d="M6 18a2 2 0 0 1 2-2h11"/></S>;
const IconCard = (p) => <S {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></S>;
const IconChart = (p) => <S {...p}><path d="M4 19V5M4 19h16"/><path d="M8 16v-5M12 16V8M16 16v-7M20 16v-3"/></S>;
const IconShield = (p) => <S {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></S>;
const IconSettings = (p) => <S {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"/></S>;
const IconCrown = (p) => <S {...p}><path d="m5 18 1.5-11 3.5 6L12 4l2 9 3.5-6L19 18H5Z"/></S>;

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Beranda', Icon: IconHome },
  { to: '/dashboard/classic', label: 'Dasbor', Icon: IconGraph },
  { to: '/journal/new', label: 'Jurnal', Icon: IconBook },
  { to: '/subscription', label: 'Akun', Icon: IconCard },
  { to: '/risk', label: 'Laporan', Icon: IconChart },
];

const NAV_BOTTOM = [
  { to: '/subscription', label: 'Upgrade ke Pro', Icon: IconCrown },
  { to: '/workspace', label: 'Pengaturan', Icon: IconSettings },
];

function TopNav() {
  const location = useLocation();
  return (
    <nav className="tw-topnav" style={{
      height: '56px',
      background: '#080B12',
      borderBottom: '1px solid #1A2234',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      flexShrink: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <Link to="/workspace" style={{
          fontWeight: 700, fontSize: '18px', color: '#FFFFFF',
          textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ width: '20px', height: '20px', background: 'linear-gradient(90deg, #3B82F6, #10B981)', borderRadius: '4px' }} />
          HUNTERTRADES
        </Link>
        <div style={{ display: 'flex', gap: '8px', background: '#1A2234', borderRadius: '8px', padding: '0 8px' }}>
          <NavLink to="/dashboard" className="tw-module-btn" style={({ isActive }) => ({
            padding: '8px 16px', borderRadius: '6px',
            background: isActive ? '#3B82F6' : 'transparent',
            color: isActive ? '#FFFFFF' : '#8CA1B8',
            fontSize: '13px', fontWeight: 500, textDecoration: 'none',
          })}>Dasbor</NavLink>
          <NavLink to="/journal/new" className="tw-module-btn" style={({ isActive }) => ({
            padding: '8px 16px', borderRadius: '6px',
            background: isActive ? '#3B82F6' : 'transparent',
            color: isActive ? '#FFFFFF' : '#8CA1B8',
            fontSize: '13px', fontWeight: 500, textDecoration: 'none',
          })}>Jurnal</NavLink>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button className="tw-search-btn" style={{
          background: '#1A2234', border: '1px solid #334155', borderRadius: '6px',
          padding: '8px 12px', color: '#94A3B8', fontSize: '13px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          Cari <kbd style={{ background: '#334155', border: 'none', borderRadius: '4px', padding: '2px 6px', fontSize: '11px' }}>Ctrl K</kbd>
        </button>
        <div className="tw-session-clock" style={{
          background: '#1A2234', border: '1px solid #334155', borderRadius: '6px',
          padding: '6px 12px', fontSize: '13px', color: '#94A3B8',
        }}>
          <span>London · </span>
          <span id="tw-live-clock" style={{ fontFamily: 'monospace', color: '#3B82F6' }}>15:17</span>
        </div>
        <button className="tw-notify-btn" style={{
          background: '#1A2234', border: '1px solid #334155', borderRadius: '6px',
          padding: '8px', cursor: 'pointer', position: 'relative',
        }}>
          <IconShield size={18} color="#94A3B8" />
          <span className="tw-notify-badge" style={{
            position: 'absolute', top: '4px', right: '4px',
            background: '#EF4444', color: '#FFFFFF', borderRadius: '50%',
            width: '18px', height: '18px', fontSize: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>3</span>
        </button>
        <Link to="/subscription" style={{
          background: '#1A2234', border: '1px solid #334155', borderRadius: '6px',
          padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
          textDecoration: 'none',
        }}>
          <span style={{ width: '32px', height: '32px', background: '#3B82F6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 600, color: '#fff' }}>U</span>
          <span style={{ color: '#94A3B8', fontSize: '13px' }}>Akun</span>
        </Link>
      </div>
    </nav>
  );
}

function LeftIconRail() {
  const location = useLocation();
  return (
    <nav className="tw-idebar" style={{
      width: '64px',
      background: '#080B12',
      borderRight: '1px solid #1A2234',
      padding: '12px 0',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      height: '100vh',
      position: 'sticky',
      top: 0,
      overflowY: 'auto',
      flexShrink: 0,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
        {NAV_ITEMS.map(({ to, label, Icon }) => {
          const active = location.pathname === to || location.pathname.startsWith(to + '/');
          return (
            <NavLink key={to} to={to} title={label} aria-label={label}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                padding: '8px 4px', textDecoration: 'none', fontSize: '10px', fontWeight: 500,
                color: active ? '#3B82F6' : '#94A3B8',
                background: active ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                borderRadius: '8px', width: '52px',
              }}>
              <Icon size={18} color={active ? '#3B82F6' : '#94A3B8'} />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
        {NAV_BOTTOM.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} title={label} aria-label={label}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
              padding: '8px 4px', textDecoration: 'none', fontSize: '10px', fontWeight: 500,
              color: label.startsWith('Upgrade') ? '#F59E0B' : '#94A3B8',
              background: label.startsWith('Upgrade') ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
              border: label.startsWith('Upgrade') ? '1px solid #F59E0B' : 'none',
              borderRadius: '8px', width: '52px',
            }}>
            <Icon size={18} color={label.startsWith('Upgrade') ? '#F59E0B' : '#94A3B8'} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default function AppShell({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#080B12' }}>
      <LeftIconRail />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopNav />
        <main style={{ flex: 1, padding: '12px 16px 48px', overflow: 'auto' }}>
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}