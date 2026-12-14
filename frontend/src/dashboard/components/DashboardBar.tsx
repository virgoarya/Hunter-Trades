import { RefreshCw, Info } from 'lucide-react';
import { useDashboardData } from '../hooks/useDashboardData';
import { useBoardManager } from '../hooks/useBoardManager';
import type { DashboardMetrics } from '../types';

export default function DashboardBar({ onFilterClick }: { onFilterClick?: () => void }) {
  const { accounts } = useDashboardData();
  const { activeBoard, setActiveBoard, boards, toggleEdit, editing } = useBoardManager();

  const hasMultipleAccounts = accounts && accounts.length > 0;
  const accountList = accounts || [];

  return (
    <div className="db-bar">
      {/* Left: Live dot, demo banner, account selector */}
      <div className="db-bar-left">
        <span className="db-live-dot" title="Live">
          ●
        </span>
        {editing && (
          <span className="db-bar-badge">Editing</span>
        )}

        {hasMultipleAccounts && (
          <select className="db-account-select" disabled>
            <option value="all">Semua Akun ({accountList.length})</option>
            {accountList.map((acc, i) => (
              <option key={i} value={acc.id || i}>
                {acc.name || `Akun ${i + 1}`}
              </option>
            ))}
          </select>
        )}

        <button className="db-bar-btn db-bar-btn-ghost" onClick={() => {}}>
          <RefreshCw size={14} />
          <span>Sinkronisasi</span>
        </button>
        <button className="db-bar-btn db-bar-btn-ghost">
          <Info size={14} />
          <span>Temukan Insight</span>
        </button>
      </div>

      {/* Right: Tabs, range selector, filter */}
      <div className="db-bar-right">
        <div className="db-bar-tabs">
          <button className="db-tab" onClick={() => setActiveBoard(activeBoard?.id)}>
            Metrics
          </button>
          <button className="db-tab">Calendar</button>
          <button className="db-tab">News</button>
        </div>
        <select className="db-range-select">
          <option>7D</option>
          <option>30D</option>
          <option>90D</option>
          <option>ALL</option>
        </select>
        {onFilterClick && (
          <button className="db-bar-btn db-bar-btn-ghost" onClick={onFilterClick}>
            Filter
          </button>
        )}
      </div>
    </div>
  );
}