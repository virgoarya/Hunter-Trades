export const WIDGET_CATALOGUE = [
  // FREE
  { id: 'trade-count', title: 'Jumlah Perdagangan', description: 'Frekuensi trade harian dalam bentuk histogram.', tier: 'free', category: 'Performa', defaultSpan: 6 },
  { id: 'win-streak', title: 'Rentetan Kemenangan', description: 'Streak menang/kalah terbaik dan terburuk.', tier: 'free', category: 'Performa', defaultSpan: 4 },
  { id: 'balance-curve', title: 'Kurva Saldo', description: 'Pertumbuhan saldo akun dari waktu ke waktu.', tier: 'free', category: 'Performa', defaultSpan: 8 },
  { id: 'profit-curve', title: 'Kurva Keuntungan', description: 'Akumulasi profit bersih kumulatif.', tier: 'free', category: 'Performa', defaultSpan: 4 },
  { id: 'symbol-dist', title: 'Distribusi Simbol', description: 'Donut chart distribusi simbol yang diperdagangkan.', tier: 'free', category: 'Simbol & Instrumen', defaultSpan: 4 },
  { id: 'long-short', title: 'Long vs Short Ratio', description: 'Perbandingan winrate long dan short.', tier: 'free', category: 'Performa', defaultSpan: 4 },

  // PRO
  { id: 'radar-score', title: 'Performance Radar Score', description: 'Skor 6-axis: Win%, PF, Consistency, Recovery, Drawdown, Expectancy.', tier: 'pro', category: 'Performa', defaultSpan: 1 },
  { id: 'session-perf', title: 'Performa per Sesi Trading', description: 'Breakdown P&L sesi Asia, London, New York.', tier: 'pro', category: 'Waktu & Sesi', defaultSpan: 1 },
  { id: 'hourly-heatmap', title: 'Heatmap Hari & Jam', description: 'Matriks profitabilitas per hari dan jam.', tier: 'pro', category: 'Waktu & Sesi', defaultSpan: 2 },
  { id: 'drawdown-curve', title: 'Drawdown Underwater Curve', description: 'Kurva drawdown peak-to-trough dari equity.', tier: 'pro', category: 'Risiko & Drawdown', defaultSpan: 2 },
  { id: 'r-multiple', title: 'R-Multiple Distribution', description: 'Histogram distribusi risk-to-reward (R).', tier: 'pro', category: 'Risiko & Drawdown', defaultSpan: 1 },
  { id: 'ai-edge', title: 'AI Edge & Mistake Tracker', description: 'Insight pola perilaku dan tag kesalahan trading.', tier: 'pro', category: 'Performa', defaultSpan: 1 },
];

export const CATALOGUE_CATEGORIES = ['Semua', 'Performa', 'Risiko & Drawdown', 'Waktu & Sesi', 'Simbol & Instrumen'];

export const DEFAULT_BOARD = {
  id: 'metrics-default',
  name: 'Metrics',
  widgets: [
    { id: 'balance-curve', span: 8 },
    { id: 'profit-curve', span: 4 },
    { id: 'symbol-dist', span: 4 },
    { id: 'win-streak', span: 4 },
    { id: 'long-short', span: 4 },
    { id: 'trade-count', span: 6 },
  ],
};

export function getCatalogueItem(id) {
  return WIDGET_CATALOGUE.find((w) => w.id === id) || null;
}
