import { NavLink } from 'react-router-dom';

export default function BottomNav() {
  const items = [
    { path: '/dashboard', label: 'Home', icon: '🏠' },
    { path: '/journal/new', label: 'Journal', icon: '📝' },
    { path: '/risk', label: 'Risk', icon: '⚠️' },
    { path: '/tier', label: 'Tier', icon: '🏅' },
    { path: '/community', label: 'Community', icon: '👥' },
    { path: '/alerts', label: 'Alerts', icon: '🔔' },
  ];

  return (
    <nav className="mobile-bottom-nav">
      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
        >
          <span className="mobile-nav-icon">{item.icon}</span>
          <span className="mobile-nav-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}