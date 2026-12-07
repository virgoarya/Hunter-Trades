/**
 * Widget registry keys and layout shapes for the widget dashboard.
 * Plain JS (repo is Vite + React 18 + JS, no TypeScript).
 */

export const WIDGET_KEYS = {
  KPI_NET_PNL: 'kpi-net-pnl',
  KPI_WIN_RATE: 'kpi-win-rate',
  KPI_PROFIT_FACTOR: 'kpi-profit-factor',
  KPI_AVG_WIN_LOSS: 'kpi-avg-win-loss',
  SCORE_RADAR: 'score-radar',
  CUMULATIVE_PNL: 'cumulative-pnl',
  PERFORMANCE_CALENDAR: 'performance-calendar',
  RECENT_TRADES: 'recent-trades',
};

export const WIDGET_LABELS = {
  'kpi-net-pnl': 'Net P&L',
  'kpi-win-rate': 'Win Rate',
  'kpi-profit-factor': 'Profit Factor',
  'kpi-avg-win-loss': 'Avg Win / Loss',
  'score-radar': 'Score Radar',
  'cumulative-pnl': 'Cumulative P&L',
  'performance-calendar': 'Performance Calendar',
  'recent-trades': 'Recent Trades',
};

/** @typedef {'kpi-net-pnl'|'kpi-win-rate'|'kpi-profit-factor'|'kpi-avg-win-loss'|'score-radar'|'cumulative-pnl'|'performance-calendar'|'recent-trades'} WidgetKey */

/**
 * @typedef {Object} LayoutWidget
 * @property {WidgetKey} id
 * @property {number} span - grid-column span (1-12)
 * @property {number} [rowSpan]
 */

/** @typedef {Object} DashboardLayout
 * @property {string} templateId
 * @property {LayoutWidget[]} widgets
 * @property {Record<string, boolean>} hidden - widgetKey -> hidden flag
 */

export const DEFAULT_TEMPLATE_ID = 'executive';

export const LAYOUT_STORAGE_KEY = 'ht_dashboard_layout_v1';