import { useMemo, useState } from 'react';
import { PlanProvider, usePlan } from './context/PlanContext';
import DashboardBar from './components/DashboardBar';
import MetricsSummaryRail from './components/MetricsSummaryRail';
import WidgetFrame from './components/WidgetFrame';
import WidgetCatalogueModal from './components/WidgetCatalogueModal';
import { useBoardManager } from './hooks/useBoardManager';
import useDashboardData from './hooks/useDashboardData';
import { getCatalogueItem } from './config/widgetCatalogue';
import { selectDashboard, DEMO_SUMMARY } from './data';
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
  const { metrics: baseMetrics, journals, accounts, loading, error, isDemo } = useDashboardData();
  const { isPro, plan, openUpgrade } = usePlan();
  const [editing, setEditing] = useState(false);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [range, setRange] = useState('30D');
  const [session, setSession] = useState('');
  const [accountId, setAccountId] = useState('all');
  const [filters, setFilters] = useState({ symbol: 'all', side: 'all', tags: 'all' });

  const days = useMemo(() => (range === 'ALL' ? Infinity : Number(range.replace('D', '')) || 30), [range]);
  const hasData = Array.isArray(journals) && journals.length > 0;
  const { filtered, metrics } = useMemo(
    () => selectDashboard(journals, { days, accountId, session, filters, overviewSummary: DEMO_SUMMARY }),
    [journals, days, accountId, session, filters],
  );

  const base = useMemo(
    () => ({ ...baseMetrics, ...metrics, hasData }),
    [baseMetrics, metrics, hasData],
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
        span={widget.span || widget.san}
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
      <DashboardBar
        accounts={accounts}
        selectedAccountId={accountId}
        onAccountChange={setAccountId}
        range={range}
        onRangeChange={setRange}
        session={session}
        onSessionChange={setSession}
        symbols={symbolOptions}
        filters={filters}
        onFiltersChange={setFilters}
        isPro={isPro}
        onUpgrade={openUpgrade}
        onCatalogue={() => setCatalogueOpen(true)}
        showDemo={isDemo}
      />

      <div className="db-layout">
        <div className="db-board">
           <MetricsSummaryRail metrics={base} loading={loading} />
        </div>
        <div className="db-board">
          <div className="db-grid">
            {board.activeBoard.widgets.map((widget, i) => renderWidget(widget, i))}
          </div>
        </div>
      </div>
      <WidgetCatalogueModal open={catalogueOpen} onClose={() => setCatalogueOpen(false)} isPro={isPro} installedIds={board.activeBoard.widgets.map((w) => w.id)} onAdd={(id) => { board.addWidget(id); }} />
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
