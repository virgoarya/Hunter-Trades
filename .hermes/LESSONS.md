# Lessons Learned (LESSONS.md)

## Navigation & Layout

- **AppShell consolidation**: Menyimpan semua navigasi di satu komponen (AppShell.jsx) lebih mudah dipelihara daripada memecahnya ke multiple files. Inline SVG icons lebih simpel untuk static logo.

- **Routing**: Hapus duplikat route `/dashboard/classic`. Redirect ke `/dashboard` untuk backward compatibility.

## Dashboard System

- **Widget-based dashboard**: Versi AnalyticsDashboard dengan sistem widget bersifat drag-and-drop, jauh lebih fleksibel daripada versi SVG chart statis.

- **Pro/Non-Pro gating**: Pro features (radar-score, session-perf, dll) di-*lock* saja, bukan disembunyikan. Ini lebih baik UX-nya.

- **Typo fix**: `widget.san` > `widget.span` (typo data binding)

## CSS Design System

- **Design tokens**: Semua warna, spacing, radius, shadow harus diatur di `:root` di `styles.css`. Hindari duplikasi di komponen lain.

- **Theme consistency**: `--color-primary` = #8b5cf6, `--color-gold` = #fbbf24 (Terminal Noir theme)

- **Font**: Plus Jakarta Sans utama, fallback ke system fonts

## Files Removed

| File | Reason |
|------|--------|
| `TopNav.jsx` | Duplikat AppShell TopNav |
| `LeftIconRail.jsx` | Duplikat AppShell LeftRail |
| `Dashboard.jsx` | Redundant with AnalyticsDashboard |

## Future Improvements

1. Server-side rendering untuk SEO
2. Dark mode toggle
3. Keyboard shortcuts universal (Ctrl+K untuk quickfind)
4. PWA support

