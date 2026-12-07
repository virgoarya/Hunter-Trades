import { useEffect, useRef, useState } from 'react';
import { IconChevronDown, IconSliders, IconRefresh, IconInfo, IconPencil } from '../icons';

const RANGES = [
  { id: '7D', label: '7 Hari' },
  { id: '30D', label: '30 Hari' },
  { id: '90D', label: '90 Hari' },
  { id: 'ALL', label: 'Semua' },
];

const SESSIONS = ['Semua Sesi', 'Asia', 'London', 'New York', 'Tokyo'];

export default function DashboardBar({
  accounts, selectedAccountId, onAccountChange,
  range, onRangeChange, session, onSessionChange,
  onEdit, onCatalogue,
  symbols, filters, onFiltersChange,
  isPro, onUpgrade, showDemo,
}) {
  const [menu, setMenu] = useState(null);

  const barRef = useRef(null);

  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenu(null); };
    const onClick = (e) => { if (barRef.current && !barRef.current.contains(e.target)) setMenu(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onClick);
    };
  }, [menu]);

  const accountList = Array.isArray(accounts) ? accounts.filter((a) => a && a.id !== 'demo') : [];

  const toggle = (key) => setMenu((m) => (m === key ? null : key));

  return (
    <div className="db-bar" ref={barRef}>
      <div className="db-bar-left">
        <div className="db-bar-account">
          <span className="db-live-dot" aria-hidden="true" />
          <span className="db-bar-account-label">Akun Terhubung</span>
          <div className="db-bar-account-select">
            <select aria-label="Pilih akun" value={selectedAccountId || 'all'} onChange={(e) => onAccountChange(e.target.value)}>
              <option value="all">Semua akun</option>
              {accountList.map((a) => (
                <option key={a.id || a.account_id} value={a.id || a.account_id}>
                  {a.name || a.account_id || a.label || 'Akun'}
                </option>
              ))}
            </select>
            <IconChevronDown size={13} />
          </div>
          <span className="db-bar-sync" title="Terakhir sinkron">
            <IconRefresh size={13} />
            Baru saja
          </span>
          <button type="button" className="db-bar-btn db-bar-btn-ghost" onClick={onUpgrade} title="Insight AI">
            <IconInfo size={14} /> Temukan insight
          </button>
        </div>

        {showDemo ? (
          <div className="demo-banner">
            <span>Ruang kerja demo — Anda sedang melihat data demo</span>
            <button type="button" onClick={onUpgrade}>Hubungkan akun trading →</button>
          </div>
        ) : null}
      </div>

      <div className="db-bar-right">
        <div className="db-bar-tabs">
          <button type="button" className={`db-tab-active`} aria-current="true">Metrics</button>
          <button type="button">Calendar</button>
          <button type="button">News</button>
          <span className="db-board-dropdown">
            <button type="button">My boards</button>
            <IconChevronDown size={12} />
          </span>
          <button type="button" className="db-board-plus" title="Buat board baru" aria-label="Buat board baru">+</button>
          <button type="button" className="db-board-edit" onClick={onEdit} title="Edit template" aria-label="Edit template"><IconPencil size={14} /></button>
        </div>

        <div className="db-bar-filters">
          <div className={`db-bar-filter ${menu === 'range' ? 'open' : ''}`}>
            <button type="button" className="db-bar-filter-trigger" aria-haspopup="true" aria-expanded={menu === 'range'} aria-controls="db-pop-range" onClick={() => toggle('range')}>
              <span>{formatRange(range)}</span>
              <IconChevronDown size={12} />
            </button>
            {menu === 'range' && (
              <div className="db-bar-pop" id="db-pop-range" role="group" aria-label="Rentang waktu">
                {RANGES.map((r) => (
                  <button key={r.id} type="button" aria-pressed={range === r.id} className={`db-bar-opt ${range === r.id ? 'active' : ''}`} onClick={() => { onRangeChange(r.id); setMenu(null); }}>
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="db-bar-filter">
            <button type="button" className="db-bar-filter-trigger" aria-haspopup="true" aria-expanded={menu === 'session'} aria-controls="db-pop-session" onClick={() => toggle('session')}>
              <span>{session || 'Semua Sesi'}</span>
              <IconChevronDown size={12} />
            </button>
            {menu === 'session' && (
              <div className="db-bar-pop" id="db-pop-session" role="group" aria-label="Sesi perdagangan">
                {SESSIONS.map((s) => (
                  <button key={s} type="button" aria-pressed={s === 'Semua Sesi' ? session === '' : session === s} className={`db-bar-opt ${(s === 'Semua Sesi' ? session === '' : session === s) ? 'active' : ''}`} onClick={() => { onSessionChange(s === 'Semua Sesi' ? '' : s); setMenu(null); }}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="db-bar-filter">
            <button type="button" className="db-bar-filter-trigger" aria-haspopup="true" aria-expanded={menu === 'filter'} aria-controls="db-pop-filter" onClick={() => toggle('filter')}>
              <span>Filter</span>
              <IconChevronDown size={12} />
            </button>
            {menu === 'filter' && (
              <div className="db-bar-pop db-bar-pop-wide" id="db-pop-filter" role="group" aria-label="Filter simbol dan sisi">
                <label className="db-bar-field">
                  <span>Simbol</span>
                  <select value={filters.symbol || 'all'} onChange={(e) => onFiltersChange({ ...filters, symbol: e.target.value })}>
                    <option value="all">Semua simbol</option>
                    {symbols.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="db-bar-field">
                  <span>Side</span>
                  <select value={filters.side || 'all'} onChange={(e) => onFiltersChange({ ...filters, side: e.target.value })}>
                    <option value="all">Semua</option>
                    <option value="long">Long</option>
                    <option value="short">Short</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          <button type="button" className="db-bar-btn db-bar-btn-primary" onClick={onCatalogue}>
            <IconSliders size={14} /> Add widget
          </button>
        </div>
      </div>
      {showDemo ? (
        <div className="db-bar-demo" role="status">
          <span className="db-bar-demo-dot" aria-hidden="true" />
          <span><strong>Mode Demo</strong> — menampilkan data contoh 500 transaksi.</span>
          <span className="db-bar-demo-hint">Lengkapi koneksi broker untuk memakai data nyata.</span>
        </div>
      ) : null}
    </div>
  );
}

function formatRange(r) {
  if (r === 'ALL') return 'Sep 1, 2025 - Hari Ini';
  if (r === '90D') return '90 hari - Hari Ini';
  return `${r} - Hari Ini`;
}

