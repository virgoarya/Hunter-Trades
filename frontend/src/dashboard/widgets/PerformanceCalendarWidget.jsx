import { useState, useMemo } from 'react';
import WidgetCard from '../components/WidgetCard';
import { formatMoney, monthLabel, DEMO_CALENDAR } from '../data';
import { IconChevronLeft, IconChevronRight } from '../icons';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function dayKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function buildGrid(year, month) {
  const first = new Date(year, month, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

export default function PerformanceCalendarWidget({ calendarMap, loading, month = 11, year = 2026, onMonthChange }) {
  const [viewMonth, setViewMonth] = useState(month);
  const [viewYear, setViewYear] = useState(year);

  const grid = useMemo(() => buildGrid(viewYear, viewMonth), [viewMonth, viewYear]);
  const cells = grid.map((d) => {
    if (d === null) return { key: 'empty', empty: true };
    const key = dayKey(viewYear, viewMonth, d);
    const data = calendarMap?.[key] || null;
    return { key, day: d, data };
  });
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

  // weekly totals
  const weekly = rows.map((row, ri) => {
    const weekStart = ri * 7;
    const weekEnd = Math.min(weekStart + 6, 6); // index within calendar
    let pnl = 0;
    let trades = 0;
    row.forEach((cell) => {
      if (cell?.data) {
        pnl += cell.data.pnl;
        trades += cell.data.trades;
      }
    });
    return { index: ri + 1, pnl, trades };
  });

  const monthTotal = Object.entries(calendarMap || {})
    .filter(([k]) => k.startsWith(`${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`))
    .reduce((s, [, v]) => s + v.pnl, 0);

  const nav = (delta) => {
    const m = viewMonth + delta;
    if (m < 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else if (m > 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth(m);
    }
  };

  return (
    <WidgetCard
      title="Performance Calendar"
      span={7}
      minHeight={380}
      loading={loading}
      tooltip="Daily P&L heatmap. Click a day for detail."
      action={
        <div className="db-cal-nav">
          <span className={`db-month-total ${monthTotal >= 0 ? 'is-pos' : 'is-neg'}`}>{formatMoney(monthTotal)}</span>
          <button type="button" className="db-cal-arrow" onClick={() => nav(-1)} aria-label="Previous month"><IconChevronLeft size={14} /></button>
          <button type="button" className="db-cal-month-label">{monthLabel(viewYear, viewMonth)}</button>
          <button type="button" className="db-cal-arrow" onClick={() => nav(1)} aria-label="Next month"><IconChevronRight size={14} /></button>
        </div>
      }
    >
      <div className="db-calendar">
        <div className="db-cal-days">
          {DAY_NAMES.map((d) => <span key={d} className="db-cal-day-name">{d}</span>)}
        </div>
        <div className="db-cal-grid">
          {rows.map((row, ri) => (
            <div key={ri} className="db-cal-week">
              {row.map((cell) => (
                <div key={cell.key} className={`db-cal-cell ${!cell.data ? 'is-empty' : cell.data.pnl > 0 ? 'is-pos' : cell.data.pnl < 0 ? 'is-neg' : 'is-flat'}`}>
                  {cell.empty ? null : (
                    <>
                      <span className="db-cal-day-num">{cell.day}</span>
                      {cell.data ? (
                        <>
                          <span className="db-cal-pnl">{cell.data.pnl > 0 ? '+' : ''}{cell.data.pnl.toFixed(0)}</span>
                          <span className="db-cal-trades">{cell.data.trades} {cell.data.trades === 1 ? 'trade' : 'trades'}</span>
                        </>
                      ) : null}
                    </>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="db-cal-weekly">
          <span className="db-cal-weekly-hd">Week</span>
          {weekly.map((w) => (
            <div key={w.index} className={`db-cal-weekly-row ${w.pnl > 0 ? 'is-pos' : w.pnl < 0 ? 'is-neg' : ''}`}>
              <span className="db-cal-week-num">W{w.index}</span>
              <span className="db-cal-week-pnl">{w.pnl > 0 ? '+' : ''}{w.pnl.toFixed(0)}</span>
              <span className="db-cal-week-tr">{w.trades}</span>
            </div>
          ))}
        </div>
      </div>
    </WidgetCard>
  );
}