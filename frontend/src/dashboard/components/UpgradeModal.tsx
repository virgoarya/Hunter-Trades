import { usePlan } from '../context/PlanContext';

export default function UpgradeModal() {
  const { upgradeOpen, closeUpgrade, isPro, togglePlan } = usePlan();
  if (!upgradeOpen) return null;
  return (
    <div className="db-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeUpgrade(); }}>
      <div className="db-modal" role="dialog" aria-modal="true" aria-label="Upgrade ke Pro">
        <div className="db-modal-head">
          <div>
            <p className="db-modal-kicker">Hunter Trades Pro</p>
            <h3 className="db-modal-title">Unlock Analytics Pro</h3>
            <p className="db-modal-sub">Buka widget lanjutan, metrik risiko penuh, dan insight performa lebih dalam.</p>
          </div>
          <button type="button" className="db-drawer-close" onClick={closeUpgrade} aria-label="Close">×</button>
        </div>
        <ul className="db-pro-list">
          <li>Performance Radar Score & Drawdown Underwater</li>
          <li>Session / Hourly heatmap / R-Multiple analytics</li>
          <li>Sharpe, Sortino, Max Equity Drawdown</li>
          <li>AI Edge & Mistake Tracker</li>
        </ul>
        <div className="db-modal-actions">
          <button type="button" className="db-btn-ghost" onClick={closeUpgrade}>Nanti</button>
          <button type="button" className="db-btn-primary" onClick={() => { if (!isPro) togglePlan(); closeUpgrade(); }}>
            {isPro ? 'Pro sudah aktif' : 'Aktifkan Demo Pro'}
          </button>
        </div>
        <p className="db-modal-note">Tombol demo ini hanya toggle lokal untuk pengujian UI.</p>
      </div>
    </div>
  );
}
