import React from 'react';
import { NavLink, Location } from 'react-router-dom';
import { Home, LayoutDashboard, BookOpenText, ShieldAlert, LineChart, Settings, Crown } from 'lucide-react';

export interface IconProps {
  size?: number;
  className?: string;
}

export const IconHome = Home;
export const IconDashboard = LayoutDashboard;
export const IconBook = BookOpenText;
export const IconShield = ShieldAlert;
export const IconChart = LineChart;
export const IconSettings = Settings;
export const IconUpgrade = Crown;

export interface NavItem {
  to: string;
  label: string;
  Icon: React.ComponentType<IconProps>;
  key: string;
  warning?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/app', label: 'Workspace', Icon: IconHome, key: 'workspace' },
  { to: '/app/dashboard', label: 'Dashboard', Icon: IconDashboard, key: 'dashboard' },
  { to: '/app/journal/new', label: 'Jurnal', Icon: IconBook, key: 'journal' },
  { to: '/app/alerts', label: 'Alert', Icon: IconShield, key: 'alerts' },
  { to: '/app/risk', label: 'Risk', Icon: IconChart, key: 'risk' },
  { to: '/app/subscription', label: 'Akun', Icon: IconSettings, key: 'account' },
];

export const NAV_BOTTOM: NavItem[] = [
  { to: '/app/subscription', label: 'Upgrade to Pro', Icon: IconUpgrade, key: 'upgrade', warning: true },
];

export function renderNavItems({ items, location, activeClassName = 'tw-sidebar-item--active' }: { items: NavItem[]; location: Location; activeClassName?: string }) {
  return items.map(({ to, label, Icon }) => {
    const isActive = location.pathname === to || location.pathname.startsWith(to + '/');
    return (
      <NavLink
        key={to}
        to={to}
        className={isActive ? `tw-sidebar-item ${activeClassName}` : 'tw-sidebar-item'}
        title={label}
        aria-label={label}
      >
        <Icon size={20} />
        <span>{label}</span>
      </NavLink>
    );
  });
}
