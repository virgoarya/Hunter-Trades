import { useEffect, useMemo, useRef, useState } from 'react';
import { IconChevronDown, IconSliders, IconDollar, IconTag } from './icons';

const RANGES = [
  { key: '7D', label: '7D' },
  { key: '30D', label: '30D' },
  { key: 'YTD', label: 'YTD' },
  { key: 'ALL', label: 'ALL' },
];

const UNITS = [
  { key: 'usd', label: '$ USD', icon: IconDollar },
  { key: 'percent', label: '%' },
  { key: 'r', label: 'R' },
];

function FilterMenu({ label, options, value, onChange, open, onToggle, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    if (open) document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open, onClose]);

  return (
    <div className="db-filter" ref={ref}>
      <button type="button" className={`db-filter-trigger ${open ? 'open' : ''}`} onClick={onToggle}>
        <IconTag size={12} />
        <span>{label}</span>
        {value !== 'all' && <span className="db-filter-value">{value}</span>}
        <IconChevronDown size={12} />
      </button>
      {open && (
        <div className="db-filter-pop">
          <button type="button" className={`db-filter-opt ${value === 'all' ? 'active' : ''}`} onClick={() => { onChange('all'); onClose(); }}>
            All
          </button>
          {options.map((o) => (
            <button key={o} type="button" className={`db-filter-opt ${value === o ? 'active' : ''}`} onClick={() => { onChange(o); onClose(); }}>
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardControlBar({
  accounts,
  selectedAccountId,
  onAccountChange,
  range,
  onRangeChange,
  unit,
  onUnitChange,
  filters,
  onFiltersChange,
  onCustomize,
  symbols = [],
}) {
  const [filterOpen, setFilterOpen] = useState(null);

  return (
    <div className="db-controlbar">
      <div className="db-controlbar-left">
        <div className="db-account">
          <span className="db-account-dot" />
          <select
            className="db-account-select"
            value={selectedAccountId || ''}
            onChange={(e) => onAccountChange(e.target.value)}
            aria-label="Account"
          >
            <option value="">All Accounts</option>
            {(accounts || [])
              .filter((a) => a.kind !== 'hidden')
              .map((a) => (
                <option key={a.id} value={a.id}>{a.name || a.account_id || a.label || 'Account'}</option>
              ))}
          </select>
          <span className="db-account-count">{(accounts || []).filter((a) => a.kind !== 'hidden').length || 1}</span>
          <IconChevronDown size={13} className="db-account-caret" />
        </div>

        <div className="db-filters">
          <FilterMenu
            label="Tags"
            options={['breakout', 'risk-low', 'trend']}
            value={filters.tags}
            onChange={(v) => onFiltersChange({ ...filters, tags: v })}
            open={filterOpen === 'tags'}
            onToggle={() => setFilterOpen(filterOpen === 'tags' ? null : 'tags')}
            onClose={() => setFilterOpen(null)}
          />
          <FilterMenu
            label="Symbols"
            options={symbols.length ? symbols : ['XAUUSD','EURUSD','NAS100','BTCUSD']}
            value={filters.symbol}
            onChange={(v) => onFiltersChange({ ...filters, symbol: v })}
            open={filterOpen === 'symbol'}
            onToggle={() => setFilterOpen(filterOpen === 'symbol' ? null : 'symbol')}
            onClose={() => setFilterOpen(null)}
          />
          <FilterMenu
            label="Side"
            options={['LONG', 'SHORT']}
            value={filters.side}
            onChange={(v) => onFiltersChange({ ...filters, side: v })}
            open={filterOpen === 'side'}
            onToggle={() => setFilterOpen(filterOpen === 'side' ? null : 'side')}
            onClose={() => setFilterOpen(null)}
          />
        </div>
      </div>

      <div className="db-controlbar-right">
        <div className="db-daterange">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              className={`db-range-btn ${range === r.key ? 'active' : ''}`}
              onClick={() => onRangeChange(r.key)}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="db-unit-toggle" role="group" aria-label="Unit">
          {UNITS.map((u) => (
            <button
              key={u.key}
              type="button"
              className={`db-unit-btn ${unit === u.key ? 'active' : ''}`}
              onClick={() => onUnitChange(u.key)}
              title={u.label}
            >
              {u.key === 'usd' ? <IconDollar size={13} /> : null}
              {u.label}
            </button>
          ))}
        </div>

        <button type="button" className="db-customize-btn" onClick={onCustomize}>
          <IconSliders size={14} />
          <span>Customize</span>
        </button>
      </div>
    </div>
  );
}