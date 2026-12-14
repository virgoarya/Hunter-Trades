import React from 'react';
import { NavLink } from 'react-router-dom';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

const items: NavItem[] = [
  { path: '/app/dashboard', label: 'Home', icon: '🏠' },
  { path: '/app/journal/new', label: 'Journal', icon: '📝' },
  { path: '/app/risk', label: 'Risk', icon: '⚠️' },
  { path: '/app/tier', label: 'Tier', icon: '🏅' },
  { path: '/app/community', label: 'Community', icon: '👥' },
  { path: '/app/alerts', label: 'Alerts', icon: '🔔' },
];

export default function BottomNav() {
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