export const NAV_ITEMS = [
  { id: 'home', label: 'Beranda', to: '/app', icon: 'home' },
  { id: 'dashboard', label: 'Dasbor', to: '/app/dashboard', icon: 'dashboard' },
  { id: 'journal', label: 'Jurnal', to: '/app/journals/new', icon: 'journal' },
  { id: 'reports', label: 'Laporan', to: '/app/reports', icon: 'reports' },
  { id: 'accounts', label: 'Akun', to: '/app/subscription', icon: 'accounts' },
];

export const NAV_BOTTOM = [
  { id: 'expand', label: '+ Lebih', to: '/app/community', icon: 'more' },
  { id: 'settings', label: 'Pengaturan', to: '/app/settings', icon: 'settings' },
];

export const MODULE_SWITCHERS = [
  { id: 'trade', label: 'Trade', to: '/app/reports', icon: 'trade' },
  { id: 'journal', label: 'Journal', to: '/app/dashboard', icon: 'journal' },
  { id: 'community', label: 'Community', to: '/app/community', icon: 'community' },
];

export const CONTINUE_ITEMS = [
  {
    id: 'charts',
    category: 'Trading',
    title: 'Grafik',
    to: '/app/reports',
    icon: 'charts',
  },
  {
    id: 'journal-dashboard',
    category: 'Jurnal',
    title: 'Jurnal',
    to: '/app/dashboard',
    icon: 'dashboard',
  },
  {
    id: 'community-feed',
    category: 'Komunitas',
    title: 'Komunitas, feed, dan anggota',
    to: '/app/community',
    icon: 'community',
  },
];

export const APP_CATEGORIES = [
  {
    id: 'trading',
    label: 'Trading',
    icon: 'trade',
    apps: [
      { id: 'charts', label: 'Grafik', to: '/app/reports', icon: 'charts' },
      { id: 'alerts', label: 'Peringatan', to: '/app/alerts', icon: 'alerts', isPro: true },
      { id: 'backtesting', label: 'Backtesting', to: '/app/reports', icon: 'backtest', isPro: true },
    ],
  },
  {
    id: 'journal',
    label: 'Jurnal',
    icon: 'journal',
    apps: [
      { id: 'dashboard', label: 'Dasbor', to: '/app/dashboard', icon: 'dashboard' },
      { id: 'journal', label: 'Jurnal', to: '/app/journals/new', icon: 'journal' },
      { id: 'reports', label: 'Laporan', to: '/app/reports', icon: 'reports' },
      { id: 'accounts', label: 'Akun', to: '/app/subscription', icon: 'accounts' },
      { id: 'wave-ai', label: 'Wave AI', to: '/app/reports', icon: 'ai', isPro: true },
      { id: 'crypto', label: 'Kripto', to: '/app/reports', icon: 'crypto' },
      { id: 'calculator', label: 'Kalkulator', to: '/app/reports', icon: 'calculator' },
    ],
  },
  {
    id: 'community',
    label: 'Komunitas',
    icon: 'community',
    apps: [
      { id: 'feed', label: 'Feed', to: '/app/community', icon: 'feed', isComingSoon: true },
      { id: 'discover', label: 'Temukan', to: '/app/community', icon: 'discover', isComingSoon: true },
      { id: 'compete', label: 'Bersaing', to: '/app/community', icon: 'compete', isComingSoon: true },
      { id: 'reviews', label: 'Ulasan', to: '/app/community', icon: 'reviews' },
    ],
  },
];

export const WHATS_NEW = {
  title: 'Workspace launcher baru: buka app trading lebih cepat.',
  to: '/app/dashboard',
};
