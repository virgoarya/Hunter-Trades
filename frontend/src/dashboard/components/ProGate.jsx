import { usePlan } from '../context/PlanContext';

export function ProBadge({ small = false }) {
  return <span className={`db-pro-badge ${small ? 'sm' : ''}`}>PRO</span>;
}

export default function ProGate({ locked, label, children, compact = false }) {
  const { isPro, openUpgrade } = usePlan();
  const showLock = locked && !isPro;
  if (!showLock) return children || null;
  return (
    <button type="button" className={`db-pro-gate ${compact ? 'compact' : ''}`} onClick={openUpgrade} title="Upgrade ke Pro untuk membuka fitur ini">
      <span className="db-pro-gate-left">
        {label ? <span className="db-pro-gate-label">{label}</span> : null}
        <ProBadge small />
      </span>
      <span className="db-pro-gate-lock" aria-hidden="true">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>
      </span>
    </button>
  );
}
