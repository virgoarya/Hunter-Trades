import {
  WIDGET_KEYS,
  DEFAULT_TEMPLATE_ID,
} from '../types/dashboard';

const KPI_SPAN = 3;
const FULL = 12;
const HALF = 6;
const THIRD = 4;

export const DASHBOARD_TEMPLATES = [
  {
    id: 'executive',
    name: 'Executive Overview',
    description: 'KPIs, radar and full research board.',
    widgets: [
      { id: WIDGET_KEYS.KPI_NET_PNL, span: KPI_SPAN },
      { id: WIDGET_KEYS.KPI_WIN_RATE, span: KPI_SPAN },
      { id: WIDGET_KEYS.KPI_PROFIT_FACTOR, span: KPI_SPAN },
      { id: WIDGET_KEYS.KPI_AVG_WIN_LOSS, span: KPI_SPAN },
      { id: WIDGET_KEYS.SCORE_RADAR, span: THIRD },
      { id: WIDGET_KEYS.CUMULATIVE_PNL, span: FULL },
      { id: WIDGET_KEYS.PERFORMANCE_CALENDAR, span: HALF },
      { id: WIDGET_KEYS.RECENT_TRADES, span: HALF },
    ],
  },
  {
    id: 'risk-drawdown',
    name: 'Risk & Drawdown',
    description: 'Deep dive into risk metrics and drawdown.',
    widgets: [
      { id: WIDGET_KEYS.KPI_NET_PNL, span: KPI_SPAN },
      { id: WIDGET_KEYS.KPI_WIN_RATE, span: KPI_SPAN },
      { id: WIDGET_KEYS.KPI_PROFIT_FACTOR, span: KPI_SPAN },
      { id: WIDGET_KEYS.KPI_AVG_WIN_LOSS, span: KPI_SPAN },
      { id: WIDGET_KEYS.CUMULATIVE_PNL, span: FULL },
      { id: WIDGET_KEYS.SCORE_RADAR, span: THIRD },
      { id: WIDGET_KEYS.PERFORMANCE_CALENDAR, span: THIRD },
      { id: WIDGET_KEYS.RECENT_TRADES, span: THIRD * 2 },
    ],
  },
  {
    id: 'execution-winrate',
    name: 'Execution & Winrate',
    description: 'Trade execution, winrate analysis and journal.',
    widgets: [
      { id: WIDGET_KEYS.KPI_NET_PNL, span: KPI_SPAN },
      { id: WIDGET_KEYS.KPI_WIN_RATE, span: KPI_SPAN },
      { id: WIDGET_KEYS.KPI_PROFIT_FACTOR, span: KPI_SPAN },
      { id: WIDGET_KEYS.KPI_AVG_WIN_LOSS, span: KPI_SPAN },
      { id: WIDGET_KEYS.SCORE_RADAR, span: THIRD },
      { id: WIDGET_KEYS.RECENT_TRADES, span: FULL },
      { id: WIDGET_KEYS.CUMULATIVE_PNL, span: FULL },
      { id: WIDGET_KEYS.PERFORMANCE_CALENDAR, span: FULL },
    ],
  },
];

export const getTemplateById = (id) => DASHBOARD_TEMPLATES.find(t => t.id === id) || DASHBOARD_TEMPLATES[0];

export const getWidgetLabel = (key) => {
  const labels = {
    'kpi-net-pnl': 'Net P&L',
    'kpi-win-rate': 'Win Rate',
    'kpi-profit-factor': 'Profit Factor',
    'kpi-avg-win-loss': 'Avg Win / Loss',
    'score-radar': 'Score Radar',
    'cumulative-pnl': 'Cumulative P&L',
    'performance-calendar': 'Performance Calendar',
    'recent-trades': 'Recent Trades',
  };
  return labels[key] || key;
};