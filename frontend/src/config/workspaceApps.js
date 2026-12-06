export const NAV_ITEMS = [
  { id: 'home', label: 'Beranda', to: '/workspace', icon: 'home' },
  { id: 'dashboard', label: 'Dasbor', to: '/dashboard', icon: 'dashboard' },
  { id: 'journal', label: 'Jurnal', to: '/journal/new', icon: 'journal' },
  { id: 'accounts', label: 'Akun', to: '/subscription', icon: 'accounts' },
  { id: 'reports', label: 'Laporan', to: '/analytics', icon: 'reports' },
];

export const NAV_BOTTOM = [
  { id: 'expand', label: '+ Lebih', to: '/community', icon: 'more' },
  { id: 'settings', label: 'Pengaturan', to: '/risk', icon: 'settings' },
];

export const MODULE_SWITCHERS = [
  { id: 'trade', label: 'Trade', to: '/charts', icon: 'trade' },
  { id: 'journal', label: 'Journal', to: '/dashboard', icon: 'journal' },
  { id: 'community', label: 'Community', to: '/community', icon: 'community' },
];

export const CONTINUE_ITEMS = [
  {
    id: 'charts',
    category: 'Trading',
    title: 'Charts',
    to: '/charts',
    icon: 'charts',
  },
  {
    id: 'journal-dashboard',
    category: 'Journal',
    title: 'Dashboard',
    to: '/dashboard',
    icon: 'dashboard',
  },
  {
    id: 'community-feed',
    category: 'Community',
    title: 'Feed & Members',
    to: '/community',
    icon: 'community',
  },
];

export const APP_CATEGORIES = [
  {
    id: 'trading',
    label: 'Trading',
    icon: 'trade',
    apps: [
      { id: 'charts', label: 'Charts', to: '/charts', icon: 'charts' },
      { id: 'alerts', label: 'Alerts', to: '/alerts', icon: 'alerts', isPro: true },
      { id: 'backtesting', label: 'Backtesting', to: '/backtester', icon: 'backtest', isPro: true },
    ],
  },
  {
    id: 'journal',
    label: 'Journal',
    icon: 'journal',
    apps: [
      { id: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
      { id: 'journal', label: 'Journal', to: '/journal/new', icon: 'journal' },
      { id: 'accounts', label: 'Accounts', to: '/subscription', icon: 'accounts' },
      { id: 'reports', label: 'Reports', to: '/analytics', icon: 'reports' },
      { id: 'wave-ai', label: 'Wave AI', to: '/analytics', icon: 'ai', isPro: true },
      { id: 'crypto', label: 'Crypto', to: '/charts', icon: 'crypto' },
      { id: 'calculator', label: 'Calculator', to: '/calculators', icon: 'calculator' },
    ],
  },
  {
    id: 'community',
    label: 'Community',
    icon: 'community',
    apps: [
      { id: 'feed', label: 'Feed', to: '/community', icon: 'feed', isComingSoon: true },
      { id: 'discover', label: 'Discover', to: '/community', icon: 'discover', isComingSoon: true },
      { id: 'compete', label: 'Compete', to: '/leaderboard', icon: 'compete', isComingSoon: true },
      { id: 'reviews', label: 'Reviews', to: '/community', icon: 'reviews' },
    ],
  },
];

export const WHATS_NEW = {
  label: "What's new",
  title: 'Workspace launcher baru: buka app trading lebih cepat.',
  to: '/dashboard',
};
