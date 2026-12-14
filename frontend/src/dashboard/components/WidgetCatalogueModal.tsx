import { useEffect, useMemo, useRef, useState } from 'react';
import { WIDGET_CATALOGUE, CATALOGUE_CATEGORIES } from '../config/widgetCatalogue';

const ICONS = ['▤', '▲', '▽', '◉', '◇', '≡', '◎', '◐', '▧', '⟁', '◈', '✦'];

export default function WidgetCatalogueModal({ open, onClose, isPro, onAdd, installedIds = [] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');
  const [tier, setTier] = useState('Semua');

  const installed = new Set(installedIds);

  const filtered = useMemo(() => WIDGET_CATALOGUE.filter((w) => {
    if (category !== 'Semua' && w.category !== category) return false;
    if (tier !== 'Semua' && w.tier !== tier) return false;
    if (query && !w.title.toLowerCase().includes(query.toLowerCase()) && !w.description.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [query, category, tier]);

  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    const node = dialogRef.current;
    const focusables = () => (node
      ? Array.from(node.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter((el) => !el.disabled && el.offsetParent !== null)
      : []);
    const search = node?.querySelector('.db-catalogue-search');
    (search || node)?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onCloseRef.current(); return; }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (prev && prev.focus) prev.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="db-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="db-modal db-modal-wide" role="dialog" aria-modal="true" aria-labelledby="db-catalogue-title" ref={dialogRef} tabIndex={-1}>
        <div className="db-modal-head">
          <div>
            <p className="db-modal-kicker">Widget Catalogue</p>
            <h2 className="db-modal-title" id="db-catalogue-title">Tambah Widget ke Board</h2>
            <p className="db-modal-sub">Cari, pilih kategori, atau lihat status pemasangan.</p>
          </div>
          <button type="button" className="db-drawer-close" onClick={onClose} aria-label="Tutup">×</button>
        </div>

        <div className="db-catalogue-filters">
          <input
            className="db-catalogue-search"
            type="search"
            placeholder="Cari widget..."
            aria-label="Cari widget"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="db-pill-row">
            {CATALOGUE_CATEGORIES.map((c) => (
              <button key={c} type="button" aria-pressed={category === c} className={`db-pill ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
          <div className="db-pill-row">
            {['Semua', 'Free', 'Pro'].map((t) => (
              <button key={t} type="button" aria-pressed={tier === t} className={`db-pill ${tier === t ? 'active' : ''}`} onClick={() => setTier(t)}>
                {t === 'Pro' ? 'Pro Only' : t}
              </button>
            ))}
          </div>
        </div>

        <div className="db-catalogue-grid">
          {filtered.map((w, i) => {
            const installedNow = installed.has(w.id);
            const locked = w.tier === 'pro' && !isPro;
            return (
              <div key={w.id} className={`db-catalogue-item ${locked ? 'locked' : ''}`}>
                <div className="db-catalogue-icon" aria-hidden="true">{ICONS[i % ICONS.length]}</div>
                <div className="db-catalogue-body">
                  <div className="db-catalogue-title-row">
                    <b>{w.title}</b>
                    <span className={`db-tier ${w.tier}`}>{w.tier === 'pro' ? 'Pro' : 'Free'}</span>
                    {installedNow ? <span className="db-installed">Sudah terpasang</span> : null}
                  </div>
                  <p>{w.description}</p>
                  <div className="db-catalogue-actions">
                    {locked ? (
                      <button type="button" className="db-btn-primary" disabled>Unlock dengan Pro</button>
                    ) : (
                      <button
                        type="button"
                        className="db-btn-primary"
                        disabled={installedNow}
                        onClick={() => { onAdd(w.id); }}
                      >
                        {installedNow ? 'Terpasang' : '+ Tambahkan'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 ? <div className="db-empty-state">Tidak ada widget yang cocok.</div> : null}
        </div>
      </div>
    </div>
  );
}
