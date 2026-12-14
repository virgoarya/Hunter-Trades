import { useMemo, useState } from 'react';
import WidgetCard from '../components/WidgetCard';
import { formatMoney, buildRecentTrades, DEMO_RECENT_TRADES } from '../data';

const TABS = [
  { id: 'trades', label: 'Recent Trades' },
  { id: 'positions', label: 'Open Positions' },
  { id: 'notes', label: 'Journal Notes' },
];

function SidePill({ side }) {
  const s = (side || '').toUpperCase();
  const isLong = s === 'LONG' || s === 'BUY';
  return <span className={`db-side ${isLong ? 'is-long' : 'is-short'}`}>{s || '-'}</span>;
}

function StatusPill({ status }) {
  const cls = status === 'WIN' ? 'is-win' : status === 'LOSS' ? 'is-loss' : status === 'OPEN' ? 'is-open' : 'is-be';
  return <span className={`db-status ${cls}`}>{status}</span>;
}

export default function RecentTradesWidget({ journals, loading, recent }) {
  const [tab, setTab] = useState('trades');

  const tradeRows = useMemo(() => {
    if (Array.isArray(recent) && recent.length) return recent;
    if (Array.isArray(journals) && journals.length) return buildRecentTrades(journals, 12);
    return DEMO_RECENT_TRADES;
  }, [journals, recent]);

  const openRows = useMemo(() => {
    return (Array.isArray(journals) ? journals : [])
      .filter((j) => j.exit_time == null && j.entry_time)
      .slice(0, 12)
      .map((j) => ({
        id: j.id,
        symbol: j.symbol || '-',
        side: (j.position || 'LONG').toUpperCase(),
        close: j.entry_time ? new Date(j.entry_time).toISOString().slice(0, 10) : '-',
        pnl: Number(j.pnl) || 0,
        status: 'OPEN',
      }));
  }, [journals]);

  const noteRows = useMemo(() => {
    return (Array.isArray(journals) ? journals : [])
      .filter((j) => j.notes && String(j.notes).trim())
      .slice(0, 12)
      .map((j) => ({
        id: j.id,
        symbol: j.symbol || '-',
        side: (j.position || 'LONG').toUpperCase(),
        close: (j.exit_time || j.entry_time || j.created_at || '').slice(0, 10),
        pnl: Number(j.pnl) || 0,
        status: Number(j.pnl) > 0 ? 'WIN' : Number(j.pnl) < 0 ? 'LOSS' : 'BE',
        note: String(j.notes).slice(0, 60),
      }));
  }, [journals]);

  const rows = tab === 'trades' ? tradeRows : tab === 'positions' ? openRows : noteRows;
  const totalPnl = rows.reduce((s, r) => s + (Number(r.pnl) || 0), 0);

  return (
    <WidgetCard
      title={TABS.find((t) => t.id === tab)?.label || 'Recent Trades'}
      span={12}
      minHeight={380}
      loading={loading}
      tooltip="Recent closed trades, open positions, and journal notes."
      action={
        <div className="db-tabs">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={`db-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      }
      noPad
    >
      <div className="db-table-wrap">
        <table className="db-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Side</th>
              <th>Close Date</th>
              <th className="right">Net P&L</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={5} className="db-empty">No data for this period.</td></tr>
            ) : rows.map((r) => (
              <tr key={r.id || `${r.symbol}-${r.close}-${r.pnl}`}>
                <td className="db-symbol">{r.symbol}</td>
                <td><SidePill side={r.side || r.position} /></td>
                <td className="db-date">{r.close || '-'}</td>
                <td className={`right tabular ${Number(r.pnl) > 0 ? 'is-pos' : Number(r.pnl) < 0 ? 'is-neg' : ''}`}>
                  {Number(r.pnl) > 0 ? '+' : ''}{Number(r.pnl).toFixed(2)}
                </td>
                <td>{tab === 'notes' && r.note ? <span className="db-note-preview" title={r.note}>{r.note}</span> : <StatusPill status={r.status} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="db-table-foot">
          <span className="db-table-total">
            {tab === 'positions' ? `${rows.length} open` : tab === 'notes' ? `${rows.length} note${rows.length === 1 ? '' : 's'}` : 'Net total'}
          </span>
          <span className={`tabular ${totalPnl > 0 ? 'is-pos' : totalPnl < 0 ? 'is-neg' : ''}`}>
            {tab === 'notes' ? '' : formatMoney(totalPnl)}
          </span>
        </div>
      </div>
    </WidgetCard>
  );
}
