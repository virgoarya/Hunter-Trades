import { useState } from 'react';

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
}) {
  const [expanded, setExpanded] = useState(false);

  const shell = (
    <div
      className={`db-card db-widget ${editing ? 'is-editing' : ''} ${expanded ? 'is-expanded' : ''} ${className}`}
      style={{ gridColumn: expanded ? '1 / -1' : undefined, minHeight }}
      data-span={expanded ? 12 : (span === 2 ? 8 : 4)}
    >
      <div className="db-card-head">
        <div className="db-card-head-left">
          <div className="db-card-title-wrap">
            <div className="db-card-title-row">
              <h3 className="db-card-title">{title}</h3>
              {isPro ? <span className="db-pro-badge sm">PRO</span> : null}
            </div>
            {subtitle ? <span className="db-card-subtitle">{subtitle}</span> : null}
          </div>
        </div>
        <div className="db-card-head-right">
          {action}
          {editing ? (
            <div className="db-edit-controls">
              <button type="button" className="db-icon-btn" title="Move up" onClick={onMoveUp}><IconUp /></button>
              <button type="button" className="db-icon-btn" title="Move down" onClick={onMoveDown}><IconDown /></button>
              <button type="button" className="db-icon-btn db-span-btn" title="Toggle width" onClick={onToggleSpan}>{span === 2 ? '1/2' : 'Full'}</button>
              <button type="button" className="db-icon-btn danger" title="Remove widget" onClick={onRemove}><IconClose /></button>
            </div>
          ) : (
            <button type="button" className="db-icon-btn" title={expanded ? 'Close' : 'Fullscreen'} onClick={() => setExpanded((v) => !v)}>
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
      <div className="db-expand-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setExpanded(false); }}>
        <div className="db-expand-shell">{shell}</div>
      </div>
    );
  }
  return shell;
}
