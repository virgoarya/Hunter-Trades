import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useBoardManager } from '../../dashboard/hooks/useBoardManager';
import { useDashboardData } from '../../dashboard/hooks/useDashboardData';
import { LayoutDashboard, BookOpenText, Wallet, FileText, MoreHorizontal, Settings, Crown, Home } from 'lucide-react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import './Sidebar.css';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  dashboard: LayoutDashboard,
  journal: BookOpenText,
  reports: FileText,
  accounts: Wallet,
  more: MoreHorizontal,
  settings: Settings,
  crown: Crown,
  logo: Home,
};

function renderIcon(name: string, size = 18, className = '') {
  const Component = ICON_MAP[name] || LayoutDashboard;
  return <Component size={size} className={className} />;
}

interface NavItem {
  id: string;
  label: string;
  to: string;
  icon: string;
}

interface SidebarProps {
  className?: string;
  mobileNavOpen?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'workspace', label: 'Workspace', to: '/app', icon: 'logo' },
  { id: 'dashboard', label: 'Dasbor', to: '/app/dashboard', icon: 'dashboard' },
  { id: 'journal', label: 'Jurnal', to: '/app/journals/new', icon: 'journal' },
  { id: 'reports', label: 'Laporan', to: '/app/reports', icon: 'reports' },
];

const NAV_BOTTOM: NavItem[] = [
  { id: 'settings', label: 'Pengaturan', to: '/app/settings', icon: 'settings' },
];

export default function Sidebar({ className = '', mobileNavOpen = false }: SidebarProps) {
  const location = useLocation();
  const { boards, activeId, setActiveBoard, createBoard, editing, toggleEdit } = useBoardManager();
  const data = useDashboardData() || {};
  const accounts: any[] = data.accounts || [];

  const [dashboardExpanded, setDashboardExpanded] = useState(false);

  const handleToggleDashboard = () => {
    setDashboardExpanded(!dashboardExpanded);
  };

  const handleCreateBoard = () => {
    const name = prompt('Nama papan baru:');
    if (name) {
      createBoard(name);
    }
  };

  const toggleEditBoard = () => {
    toggleEdit();
  };

  // Seed preset boards if none exist - handled by useBoardManager already

  return (
    <aside className={`ws-rail ${className} ${mobileNavOpen ? 'open' : ''}`}>
      <div className="ws-rail-top">
        <nav className="ws-rail-nav" aria-label="Primary">
          {NAV_ITEMS.map((item: NavItem) => {
            const isDashboard = item.id === 'dashboard';
            const active = item.to === '/app' ? ['/', '/app'].includes(location.pathname) : location.pathname.startsWith(item.to);

            return (
              <div key={item.id} className="ws-rail-group">
                <Link to={item.to} className={`ws-rail-item ${active ? 'active' : ''}`}>
                  <span className="ws-rail-icon">{renderIcon(item.icon, 20)}</span>
                  <span className="ws-rail-label">{item.label}</span>
                </Link>
                {isDashboard && (
                  <>
                    <button 
                      className="ws-submenu-toggle"
                      onClick={handleToggleDashboard}
                    >
                      {dashboardExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </button>
                    {dashboardExpanded && (
                      <div className="ws-submenu">
                        <div className="ws-submenu-header">
                          <span className="ws-submenu-title">Your boards</span>
                          <button className="ws-submenu-add" onClick={handleCreateBoard}>
                            + Buat
                          </button>
                          <button className="ws-submenu-edit" onClick={toggleEditBoard}>
                            Edit current board
                          </button>
                        </div>
                        {dashboardExpanded && (
                          <div>
                            <button className="ws-submenu-preset ws-submenu-preset--metrik" onClick={() => setActiveBoard('default')}>Metrik</button>
                            <button className="ws-submenu-preset ws-submenu-preset--calendar" onClick={() => setActiveBoard('perf-calendar')}>Kalender</button>
                            <button className="ws-submenu-preset ws-submenu-preset--news" onClick={() => setActiveBoard('news-widget')}>Berita</button>
                          </div>
                        )}
                        {boards.map((board) => (
                          <button
                            key={board.id}
                            className={`ws-submenu-item ${board.id === activeId ? 'active' : ''}`}
                            onClick={() => setActiveBoard(board.id)}
                          >
                            {board.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="ws-rail-bottom">
        <Link to="/app/subscription" className="ws-rail-upgrade">
          <span className="ws-rail-upgrade-icon">{renderIcon('crown', 16)}</span>
          <span className="ws-rail-label">Upgrade to Pro</span>
        </Link>
        {NAV_BOTTOM.map((item: NavItem) => {
          const active = location.pathname.startsWith(item.to);
          return (
            <Link key={item.id} to={item.to} className={`ws-rail-item ${active ? 'active' : ''}`}>
              <span className="ws-rail-icon">{renderIcon(item.icon, 20)}</span>
              <span className="ws-rail-label">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}