import { IconInfo, IconMore, IconGrip, IconEyeOff } from '../icons';

export default function WidgetCard({
  title,
  subtitle,
  tooltip,
  action,
  children,
  className = '',
  span = 3,
  minHeight,
  loading = false,
  editMode = false,
  onHide,
  noPad = false,
}) {
  return (
    <section
      className={`db-card ${className}`}
      style={{ gridColumn: `span ${span}`, minHeight: minHeight || undefined }}
    >
      <div className="db-card-head">
        <div className="db-card-head-left">
          {editMode && <span className="db-card-grip" title="Widget"><IconGrip size={14} /></span>}
          <div className="db-card-title-wrap">
            <h3 className="db-card-title">{title}</h3>
            {subtitle && <span className="db-card-subtitle">{subtitle}</span>}
          </div>
          {tooltip && (
            <span className="db-card-info" title={tooltip} aria-label={tooltip}>
              <IconInfo size={13} />
            </span>
          )}
        </div>
        <div className="db-card-head-right">
          {action}
          {editMode && onHide && (
            <button type="button" className="db-card-hide-btn" onClick={onHide} title="Sembunyikan widget">
              <IconEyeOff size={14} />
            </button>
          )}
          {!editMode && <button type="button" className="db-card-more" aria-label="Opsi widget"><IconMore size={15} /></button>}
        </div>
      </div>
      <div className={`db-card-body ${noPad ? 'no-pad' : ''}`}>
        {loading ? <div className="db-skeleton" /> : children}
      </div>
    </section>
  );
}