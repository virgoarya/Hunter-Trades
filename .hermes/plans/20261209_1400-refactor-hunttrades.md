# Refaktor HunterTrades Journal - Unified UI & Dashboard System

**Goal**: Menyatukan dua sistem navigasi yang tidak konsisten, memperbaiki struktur dashboard widget, dan membuat semua halaman memakai design system yang seragam.

**Architecture**:  
- **Frontend**: React + Vite, menggunakan design system Terminal Noir (dark, gold accent)  
- **Navigation**: Single AppShell komponen dengan CSS modules untuk konsistensi visual  
- **Dashboard**: Widget-based grid system dengan Konfigurasi Drag & Drop  
- **Backend**: PostgreSQL + Express, API sudah stabil

**Tech Stack**: React 18, Vite, React Router 6, Recharts, PostgreSQL, Express

---

## Current State Analysis

### Masalah Utama

1. **Duplikasi Navigasi**  
   - `AppShell.jsx` (app.jsx) - inline SVG icons, 180 baris  
   - `TopNav.jsx` + `LeftIconRail.jsx` - standalone, tidak dipakai  
   - **Solusi**: Hapus file terpisah, konsolidasi ke `AppShell.jsx`

2. **Dashboard Duplikat**  
   - `/dashboard` → `AnalyticsDashboard.jsx` (widget-based)  
   - `/dashboard/classic` → `Dashboard.jsx` (SVG chart manual)  
   - **Solusi**: Pilih satu (AnalyticsDashboard lebih modern)

3. **CSS Tidak Konsisten**  
   - `styles.css` (4448 baris, global)  
   - `dashboard.css` (665 baris, scoped `.db-*`)  
   - `Workspace.css` (776 baris)  
   - **Solusi**: Konsolidasi ke design tokens yang sama

4. **Widget Dashboard tidak fleksibel**  
   - `BoardWidgets.jsx`, `ProWidgets.jsx` terpisah  
   - `widgetCatalogue.js` belum diekspor dengan baik  

---

## Perbaikan Struktur & Refactor

### Task 1: Hapus Duplikasi Komponen Navigasi
- **Files**: Delete `TopNav.jsx`, `LeftIconRail.jsx`, edit `App.jsx`
- **Verify**: `git status` tidak showing deleted files

### Task 2: Konsolidasi CSS ke Design Tokens
- **Files**: `styles.css` (extend), `dashboard.css` → import tokens
- **Action**: Buat `:root` tokens yang sama di semua page

### Task 3: Perbaiki Dashboard Widget System
- **Files**: `AnalyticsDashboard.jsx`, `WidgetFrame.jsx`, `widgetCatalogue.js`
- **Action**: Standardize widget props, tambahin drag handle

### Task 4: Redirect Legacy Routes
- **Files**: `App.jsx`
- **Action**: `/dashboard/classic` redirect ke `/dashboard`

### Task 5: Update LESSONS.md
- **Files**: `.hermes/LESSONS.md` (baru)
- **Action**: Simpan learnings refactoring

---

## Step-by-Step Implementation

### Task 1: Delete Duplicate Layout Components

**Objective**: Remove standalone TopNav.jsx and LeftIconRail.jsx that duplicate AppShell.jsx

**Files**:  
- Delete: `frontend/src/components/layout/TopNav.jsx`
- Delete: `frontend/src/components/layout/LeftIconRail.jsx`

**Verification**:  
```bash
git status
```
Expected: 2 untracked files should be gone (deleted via git rm)

---

### Task 2: Create Unified AppShell Component

**Objective**: Consolidate AppShell menjadi satu komponen dengan design tokens

**Files**:  
- Read: `frontend/src/components/layout/AppShell.jsx`
- Modify: `frontend/src/styles.css` (add shared tokens)
- Modify: `frontend/src/components/layout/AppShell.jsx`

**Action**:  
Pindahin SVG icons ke file terpisah `icons.jsx` (sudah ada), gunakan design tokens dari `styles.css`

---

### Task 3: Standardize Dashboard CSS

**Objective**: Pastikan semua halaman memakai design tokens yang sama

**Files**:  
- Read: `frontend/src/styles.css` (existing tokens)
- Read: `frontend/src/dashboard/dashboard.css`
- Modify: `frontend/src/dashboard/dashboard.css` (sync tokens)

**Action**:  
- Override tokens di `.db-page` untuk theme dark  
- Pastikan `--color-primary`, `--color-bg`, `--radius-*` konsisten

---

### Task 4: Refactor AnalyticsDashboard Widgets

**Objective**: Widget harus konsisten props, editable, dan pro-upgrade flow

**Files**:  
- Read: `frontend/src/dashboard/AnalyticsDashboard.jsx`
- Read: `frontend/src/dashboard/widgets/BoardWidgets.jsx`
- Read: `frontend/src/dashboard/config/widgetCatalogue.js`
- Modify: `frontend/src/dashboard/AnalyticsDashboard.jsx`
- Modify: `frontend/src/dashboard/config/widgetCatalogue.js`

---

### Task 5: Route Consolidation

**Objective**: Hapus duplikat route, redirect legacy

**Files**:  
- Modify: `frontend/src/App.jsx`

**Action**:  
- Hapus `/` dan `/dashboard/classic` route  
- Redirect ke `/dashboard`

---

## Testing & Validation

1. **Build Check**  
   ```bash
   cd /d/HUNTER\ TRADES && npm run build
   ```
   Expected: 0 errors

2. **Dev Mode Check**  
   ```bash
   npm run dev:frontend
   ```
   Expected: App berjalan di http://localhost:5173

3. **Git Status Check**  
   ```bash
   git status
   ```
   Expected: Only necessary changes

---

## Files Changed (Expected)

| File | Status |
|------|--------|
| `frontend/src/App.jsx` | Modified (consolidate routes) |
| `frontend/src/components/layout/AppShell.jsx` | Modified (use tokens) |
| `frontend/src/components/layout/TopNav.jsx` | Deleted |
| `frontend/src/components/layout/LeftIconRail.jsx` | Deleted |
| `frontend/src/dashboard/AnalyticsDashboard.jsx` | Modified |
| `frontend/src/dashboard/dashboard.css` | Modified |
| `frontend/src/dashboard/config/widgetCatalogue.js` | Modified |
| `.hermes/LESSONS.md` | Created |

---

## Rollback Plan

Jika ada masalah, gunakan:
```bash
git checkout HEAD -- <file>
```

---

## Progress Tracking

- [ ] Task 1: Delete duplicate layout files
- [ ] Task 2: Update AppShell with design tokens
- [ ] Task 3: Sync dashboard CSS tokens
- [ ] Task 4: Refactor widgets
- [ ] Task 5: Route consolidation
- [ ] Task 6: Create LESSONS.md
- [ ] Build verification
- [ ] Commit changes