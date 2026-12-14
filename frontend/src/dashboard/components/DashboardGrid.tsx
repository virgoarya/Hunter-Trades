import { useState } from 'react';
import { ActiveWidget, DashboardMetrics } from '../types';
import { getCatalogueItem, WIDGET_MAP } from '../config/widgetCatalogue';
import WidgetFrame from './WidgetFrame';
import type { WidgetProps } from '../widgets/MetricWidgets';

interface DashboardGridProps {
  widgets: ActiveWidget[];
  editing: boolean;
  journals: WidgetProps['journals'];
  metrics: WidgetProps['metrics'];
  loading?: boolean;
  onWidgetRemove: (id: string) => void;
  onWidgetMove?: (id: string, dir: number) => void;
  onWidgetToggleSpan?: (id: string) => void;
  onReorder?: (ids: string[]) => void;
}

export default function DashboardGrid({
  widgets,
  editing,
  journals,
  metrics,
  loading = false,
  onWidgetRemove,
  onWidgetMove,
  onWidgetToggleSpan,
  onReorder,
}: DashboardGridProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);

  if (widgets.length === 0) {
    return (
      <div className="db-grid">
        <p className="text-muted">Belum ada widget di papan ini. Klik “Edit Papan” lalu “+ Tambah Widget”.</p>
      </div>
    );
  }

  return (
    <div className="db-grid">
      {widgets.map((widget) => {
        const meta = getCatalogueItem(widget.id);
        const Widget = WIDGET_MAP[widget.id];
        const title = meta?.title ?? widget.id;

        const dragProps = editing
          ? {
              draggable: true,
              onDragStart: () => setDraggedId(widget.id),
              onDragEnd: () => setDraggedId(null),
              onDragOver: (e: React.DragEvent) => e.preventDefault(),
              onDrop: (e: React.DragEvent) => {
                e.preventDefault();
                setDraggedId(null);
                if (!draggedId || draggedId === widget.id || !onReorder) return;
                const ids = widgets.map((w) => w.id).filter((id) => id !== draggedId);
                ids.splice(ids.indexOf(widget.id), 0, draggedId);
                onReorder(ids);
              },
            }
          : {};

        return (
          <WidgetFrame
            key={widget.id}
            title={title}
            subtitle={meta?.description}
            span={widget.span}
            editing={editing}
            isPro={meta?.tier === 'pro'}
            loading={loading}
            onMoveUp={() => onWidgetMove?.(widget.id, -1)}
            onMoveDown={() => onWidgetMove?.(widget.id, 1)}
            onToggleSpan={() => onWidgetToggleSpan?.(widget.id)}
            onRemove={() => onWidgetRemove(widget.id)}
            dragProps={dragProps}
          >
            {Widget ? (
              <Widget journals={journals} metrics={metrics} loading={loading} />
            ) : (
              <span className="text-muted">Widget tidak tersedia.</span>
            )}
          </WidgetFrame>
        );
      })}
    </div>
  );
}
