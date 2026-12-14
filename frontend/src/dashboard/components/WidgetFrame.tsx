import { useEffect, useRef, useState } from 'react';

const IconExpand = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
);
const IconClose = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
);
const IconUp = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
);
const IconDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
);

export default function WidgetFrame({
  title,
  subtitle,
  span = 1,
  minHeight = 280,
  loading = false,
  editing = false,
  isPro = false,
  onMoveUp,
  onMoveDown,
  onToggleSpan,
  onRemove,
  action,
  children,
  className = '',
  dragProps = {},
}) {
  const [expanded, setExpanded] = useState(false);

  const shellRef = useRef(null);
  const expandBtnRef = useRef(null);

  useEffect(() => {
    if (!expanded) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setExpanded(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = Array.from(shellRef.current?.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') || []).filter((el) => !el.disabled && el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === shellRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    shellRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      expandBtnRef.current?.focus();
    };
  }, [expanded]);

  const shell = (
    <div
      className={`db-card db-widget ${editing ? 'is-editing' : ''} ${expanded ? 'is-expanded' : ''} ${className}`}
      style={{ gridColumn: expanded ? '1 / -1' : undefined, minHeight }}
      data-span={expanded ? 12 : span}
      tabIndex={expanded ? -1 : undefined}
      {...dragProps}
    >
      <div className="db-card-head">
        <div className="db-card-head-left">
          <div className="db-card-title-wrap">
            <div className="db-card-title-row">
              <h2 className="db-card-title">{title}</h2>
              {isPro ? <span className="db-pro-badge sm">PRO</span> : null}
            </div>
            {subtitle ? <span className="db-card-subtitle">{subtitle}</span> : null}
          </div>
        </div>
        <div className="db-card-head-right">
          {action}
          {editing ? (
            <div className="db-edit-controls">
              <button type="button" className="db-icon-btn" title="Move up" aria-label="Pindahkan widget ke atas" onClick={onMoveUp}><IconUp /></button>
              <button type="button" className="db-icon-btn" title="Move down" aria-label="Pindahkan widget ke bawah" onClick={onMoveDown}><IconDown /></button>
              <button type="button" className="db-icon-btn db-span-btn" title="Toggle width" aria-label="Ubah lebar widget" onClick={onToggleSpan}>{span === 12 ? 'Half' : 'Full'}</button>
              <button type="button" className="db-icon-btn danger" title="Remove widget" aria-label="Hapus widget" onClick={onRemove}><IconClose /></button>
            </div>
          ) : (
            <button type="button" className="db-icon-btn" ref={expandBtnRef} title={expanded ? 'Close' : 'Fullscreen'} aria-label={expanded ? 'Tutup tampilan penuh' : 'Perbesar widget'} aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
              {expanded ? <IconClose /> : <IconExpand />}
            </button>
          )}
        </div>
      </div>
      <div className="db-card-body">
        {loading ? <div className="db-skeleton" /> : children}
      </div>
    </div>
  );

  if (expanded) {
    return (
      <div className="db-expand-overlay" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => { if (e.target === e.currentTarget) setExpanded(false); }}>
        <div className="db-expand-shell">{shell}</div>
      </div>
    );
  }
  return shell;
}
