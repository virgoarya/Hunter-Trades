import type { ComponentType } from 'react';
import { MetricsSummaryWidget, RiskWidget, AccountWidget, TransactionWidget, CalendarWidget } from '../widgets/MetricWidgets';
import {
  TradeCountWidget,
  WinStreakWidget,
  BalanceCurveWidget,
  SymbolDistWidget,
  ProfitCurveWidget,
  LongShortWidget,
} from '../widgets/BoardWidgets';
import { SessionPerfWidget, HourlyHeatmapWidget } from '../widgets/ProWidgets';
import NewsWidget from '../widgets/NewsWidget';
import TradingViewWidget from '../../components/charts/TradingViewWidget';
import ChartWidget from '../../components/charts/ChartWidget';
import type { WidgetProps } from '../widgets/MetricWidgets';
import type { WidgetConfig } from '../types';

export const WIDGET_CATALOGUE: WidgetConfig[] = [
  { id: 'metrics-summary', title: 'Ringkasan Metrik', description: 'Net P&L, Return, Win Rate, Profit Factor, Expectancy.', tier: 'free', category: 'Performa', defaultSpan: 6 },
  { id: 'risk-widget', title: 'Risiko', description: 'Drawdown dan metrik risiko.', tier: 'free', category: 'Risiko & Drawdown', defaultSpan: 3 },
  { id: 'account-widget', title: 'Akun', description: 'Detail akun trading.', tier: 'free', category: 'Akun', defaultSpan: 3 },
  { id: 'transaction-widget', title: 'Transaksi', description: 'Ringkasan transaksi.', tier: 'free', category: 'Transaksi', defaultSpan: 3 },
  { id: 'trade-count', title: 'Jumlah Perdagangan', description: 'Frekuensi trade harian.', tier: 'free', category: 'Performa', defaultSpan: 6 },
  { id: 'win-streak', title: 'Rentetan Kemenangan', description: 'Streak menang/kalah hari & perdagangan.', tier: 'free', category: 'Performa', defaultSpan: 6 },
  { id: 'balance-curve', title: 'Kurva Saldo', description: 'Pertumbuhan saldo akun.', tier: 'free', category: 'Performa', defaultSpan: 12 },
  { id: 'symbol-dist', title: 'Simbol yang Diperdagangkan', description: 'Distribusi simbol.', tier: 'free', category: 'Simbol & Instrumen', defaultSpan: 4 },
  { id: 'profit-widget', title: 'Keuntungan', description: 'Kurva keuntungan bersih.', tier: 'free', category: 'Performa', defaultSpan: 4 },
  { id: 'long-short', title: 'Long vs Short Ratio', description: 'Rasio long dan short.', tier: 'free', category: 'Performa', defaultSpan: 4 },
  { id: 'perf-calendar', title: 'Kalender Performa', description: 'P&L harian dalam kalender bulanan.', tier: 'free', category: 'Waktu & Sesi', defaultSpan: 12 },
  { id: 'trade-dist', title: 'Distribusi Perdagangan', description: 'Heatmap jam perdagangan.', tier: 'pro', category: 'Waktu & Sesi', defaultSpan: 6 },
  { id: 'session-perf', title: 'Performa Sesi', description: 'Win rate per sesi pasar.', tier: 'pro', category: 'Waktu & Sesi', defaultSpan: 6 },
  { id: 'news-widget', title: 'Berita Pasar', description: 'Berita finansial terkini.', tier: 'free', category: 'Lainnya', defaultSpan: 6 },
  { id: 'tradingview-widget', title: 'TradingView Chart', description: 'Live TradingView chart dengan overlay jurnalis', tier: 'free', category: 'Visualisasi & Analisis', defaultSpan: 12 },
  { id: 'chart-widget', title: 'Kustom Chart', description: 'Lightweight Charts dengan overlay trade/journal', tier: 'free', category: 'Visualisasi & Analisis', defaultSpan: 12 },
];

export const DEFAULT_BOARD = {
  id: 'default',
  name: 'Metrik',
  widgets: [
    { id: 'trade-count', span: 6 },
    { id: 'win-streak', span: 6 },
    { id: 'balance-curve', span: 12 },
    { id: 'symbol-dist', span: 4 },
    { id: 'profit-widget', span: 4 },
    { id: 'long-short', span: 4 },
  ],
};

export const CATALOGUE_CATEGORIES = ['Semua', 'Performa', 'Risiko & Drawdown', 'Waktu & Sesi', 'Simbol & Instrumen', 'Visualisasi & Analisis', 'Akun', 'Transaksi', 'Lainnya'];

export const WIDGET_MAP: Record<string, ComponentType<WidgetProps>> = {
  'metrics-summary': MetricsSummaryWidget,
  'risk-widget': RiskWidget,
  'account-widget': AccountWidget,
  'transaction-widget': TransactionWidget,
  'trade-count': TradeCountWidget,
  'win-streak': WinStreakWidget,
  'balance-curve': BalanceCurveWidget,
  'symbol-dist': SymbolDistWidget,
  'profit-widget': ProfitCurveWidget,
  'long-short': LongShortWidget,
  'perf-calendar': CalendarWidget,
  'trade-dist': HourlyHeatmapWidget,
  'session-perf': SessionPerfWidget,
  'news-widget': NewsWidget,
  'tradingview-widget': TradingViewWidget as any,
  'chart-widget': ChartWidget as any,
};

export function getCatalogueItem(id: string) {
  return WIDGET_CATALOGUE.find((w) => w.id === id);
}