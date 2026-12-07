import { useMemo, useState } from 'react';
import { PlanProvider, usePlan } from './context/PlanContext';
import UpgradeModal from './components/UpgradeModal';
import DashboardBar from './components/DashboardBar';
import MetricsSummaryRail from './components/MetricsSummaryRail';
import WidgetFrame from './components/WidgetFrame';
import WidgetCatalogueModal from './components/WidgetCatalogueModal';
import { useBoardManager } from './hooks/useBoardManager';
import useDashboardData from './hooks/useDashboardData';
import { getCatalogueItem } from './config/widgetCatalogue';
import { selectDashboard } from './data';
import * as BoardWidgets from './widgets/BoardWidgets';
import * as ProWidgets from './widgets/ProWidgets';
import './dashboard.css';

const WIDGET_MAP = {
  'trade-count': BoardWidgets.TradeCountWidget,
  'win-streak': BoardWidgets.WinStreakWidget,
  'balance-curve': BoardWidgets.BalanceCurveWidget,
  'symbol-dist': BoardWidgets.SymbolDistWidget,
  'profit-curve': BoardWidgets.ProfitCurveWidget,
  'long-short': BoardWidgets.LongShortWidget,
  'radar-score': ProWidgets.RadarScoreWidget,
  'session-perf': ProWidgets.SessionPerfWidget,
  'hourly-heatmap': ProWidgets.HourlyHeatmapWidget,
  'drawdown-curve': ProWidgets.DrawdownCurveWidget,
  'r-multiple': ProWidgets.RMultipleWidget,
  'ai-edge': ProWidgets.AIEdgeWidget,
};

const PRO_IDS = new Set(['radar-score', 'session-perf', 'hourly-heatmap', 'drawdown-curve', 'r-multiple', 'ai-edge']);

function DashboardContent() {
  const { metrics: baseMetrics, journals, accounts, loading, error } = useDashboardData();
  const { isPro, plan, openUpgrade } = usePlan();
  const [editing, setEditing] = useState(false);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [range, setRange] = useState('30D');
  const [unit, setUnit] = useState('usd');
  const [session, setSession] = useState('');
  const [accountId, setAccountId] = useState('all');
  const [filters, setFilters] = useState({ symbol: 'all', side: 'all', tags: 'all' });

  const days = useMemo(() => (range === 'ALL' ? Infinity : Number(range.replace('D', '')) || 30), [range]);
  const hasData = Array.isArray(journals) && journals.length > 0;
  const { filtered, metrics } = useMemo(
    () => selectDashboard(journals, { days, accountId, session, filters }),
    [journals, days, accountId, session, filters],
  );

  const base = useMemo(
    () => (hasData ? { ...baseMetrics, ...metrics, hasData: true } : baseMetrics),
    [hasData, baseMetrics, metrics],
  );


  const symbolOptions = useMemo(() => {
    const set = new Set((Array.isArray(journals) ? journals : []).map((j) => String(j.symbol || '').toUpperCase()).filter(Boolean));
    return Array.from(set).sort();
  }, [journals]);

  const board = useBoardManager();

  const renderWidget = (widget, index) => {
    const widgetId = widget.id;
    const item = getCatalogueItem(widgetId);
    const Comp = WIDGET_MAP[widgetId];
    if (!item || !Comp) return null;
    const locked = PRO_IDS.has(widgetId) && !isPro;
    const editingWidget = editing;
    return (
      <WidgetFrame
        key={widgetId}
        title={item.title}
        span={widget.span === 2 ? 2 : 1}
        editing={editingWidget}
        isPro={locked || item.tier === 'pro'}
        loading={loading}
        onMoveUp={() => board.moveWidget(widgetId, -1)}
        onMoveDown={() => board.moveWidget(widgetId, 1)}
        onToggleSpan={() => board.toggleSpan(widgetId)}
        onRemove={() => board.removeWidget(widgetId)}
      >
        {locked ? (
          <div className="db-locked-widget">
            <div className="db-locked-badge">PRO</div>
            <p>{item.title} adalah fitur Pro.</p>
            <button type="button" className="db-btn-primary" onClick={openUpgrade}>Unlock dengan Pro</button>
          </div>
        ) : (
          <Comp journals={filtered || []} metrics={base} loading={loading} />
        )}
      </WidgetFrame>
    );
  };

  return (
    <div className="db-page">
      <header className="db-topbar">
        <div>
          <p className="db-eyebrow">Hunter Trades</p>
          <h1 className="db-title">Analytics Dashboard</h1>
          <p className="db-subtitle">Ringkasan performa, risiko, dan eksekusi perdagangan Anda.</p>
        </div>
        <div className="db-topbar-actions">
          <span className="db-plan-chip">{isPro ? 'PRO' : 'FREE'}</span>
          {plan === 'free' ? (
            <button type="button" className="db-btn-primary" onClick={openUpgrade}>Upgrade ke Pro</button>
          ) : (
            <button type="button" className="db-btn-ghost" onClick={openUpgrade}>Pro Aktif</button>
          )}
        </div>
      </header>

      <DashboardBar
        accounts={accounts}
        selectedAccountId={accountId}
        onAccountChange={setAccountId}
        showDemo={!hasData && !loading}
        range={range}
        onRangeChange={setRange}
        unit={unit}
        onUnitChange={setUnit}
        session={session}
        onSessionChange={setSession}
        onEdit={() => setEditing((v) => !v)}
        onCatalogue={() => setCatalogueOpen(true)}
        symbols={symbolOptions}
        filters={filters}
        onFiltersChange={setFilters}
        isPro={isPro}
        onUpgrade={openUpgrade}
      />

      {editing && (
        <div className="db-edit-bar">
          <span>Mode Edit Template Aktif — Atur posisi, ukuran, atau tambah widget baru</span>
          <div>
            <button type="button" className="db-btn-ghost" onClick={() => board.resetBoard()}>Reset</button>
            <button type="button" className="db-btn-primary" onClick={() => setEditing(false)}>Selesai / Simpan</button>
          </div>
        </div>
      )}

      <div className="db-layout">
        <MetricsSummaryRail metrics={base} loading={loading} />

        <main className="db-board">
          {board.activeBoard.widgets.length === 0 ? (
            <div className="db-empty-widgets">
              <p>Belum ada widget di board ini.</p>
              <button type="button" className="db-btn-primary" onClick={() => setCatalogueOpen(true)}>Tambah Widget</button>
            </div>
          ) : (
            <div className="db-grid">
              {board.activeBoard.widgets.map((widget, i) => renderWidget(widget, i))}
            </div>
          )}
          <button type="button" className="db-add-widget" onClick={() => setCatalogueOpen(true)}>+ Tambah Widget dari Katalog</button>
        </main>
      </div>

      <WidgetCatalogueModal open={catalogueOpen} onClose={() => setCatalogueOpen(false)} isPro={isPro} installedIds={board.activeBoard.widgets.map((w) => w.id)} onAdd={(id) => { board.addWidget(id); }} />
      <UpgradeModal />
    </div>
  );
}

export default function AnalyticsDashboard() {
  return (
    <PlanProvider>
      <DashboardContent />
    </PlanProvider>
  );
}
