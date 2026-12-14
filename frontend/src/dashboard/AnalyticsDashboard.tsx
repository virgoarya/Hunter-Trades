import { useState, useEffect } from 'react';
import { useBoardManager } from './hooks/useBoardManager';
import { useDashboardData } from './hooks/useDashboardData';
import DashboardGrid from './components/DashboardGrid';
import MetricsSummaryRail from './components/MetricsSummaryRail';
import DashboardBar from './components/DashboardBar';
import { WIDGET_CATALOGUE } from './config/widgetCatalogue';
import { Board } from './types';
import './dashboard.css';

export default function AnalyticsDashboard() {
  const {
    activeBoard,
    editing,
    toggleEdit,
    updateBoard,
  } = useBoardManager();
  const { journals, metrics, loading } = useDashboardData();

  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [boardNameInput, setBoardNameInput] = useState(activeBoard?.name || '');
  const [draftBoard, setDraftBoard] = useState<Board | null>(null);

  useEffect(() => {
    setBoardNameInput(activeBoard?.name || '');
    if (editing) {
      setDraftBoard(activeBoard);
    } else {
      setDraftBoard(null);
    }
  }, [editing, activeBoard]);

  const handleSave = () => {
    if (draftBoard) {
      updateBoard(draftBoard);
    }
    toggleEdit();
  };

  const handleCancel = () => {
    setDraftBoard(null);
    toggleEdit();
  };

  if (!activeBoard || !activeBoard.name) return null;
  const currentBoard = editing && draftBoard ? draftBoard : activeBoard;

  const updateDraft = (updater: (b: Board) => Board) => {
    if (draftBoard) setDraftBoard(updater(draftBoard));
  };

  return (
    <div className="db-page">
      <DashboardBar onFilterClick={() => {}} />

      {editing && (
        <div className="db-edit-bar">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%' }}>
            <input
              type="text"
              value={boardNameInput}
              onChange={(e) => setBoardNameInput(e.target.value)}
              style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', color: 'var(--fg)', padding: '6px 10px', borderRadius: 6 }}
            />
            <button className="db-btn-ghost" onClick={() => updateDraft(b => ({ ...b, name: boardNameInput }))}>Ubah Nama</button>
            <button className="db-btn-primary" onClick={() => setCatalogueOpen(true)}>+ Tambah Widget</button>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
              <button className="db-bar-btn db-bar-btn-ghost" onClick={handleCancel}>Batal</button>
              <button className="db-bar-btn db-bar-btn-primary" onClick={handleSave}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      <header className="db-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p className="db-eyebrow">Dasbor Aktif</p>
          <h1 className="db-title">{currentBoard?.name || 'Memuat...'}</h1>
          <p className="db-subtitle">{(currentBoard?.widgets || []).length} widget aktif</p>
        </div>
        <div>
          {!editing && (
            <button className="db-bar-btn db-bar-btn-ghost" onClick={toggleEdit}>Edit Papan</button>
          )}
        </div>
      </header>

      <div className="db-layout">
        <aside className="db-rail">
          <MetricsSummaryRail metrics={metrics} loading={loading} />
        </aside>
        <div className="db-board">
          <DashboardGrid
            widgets={currentBoard?.widgets || []}
            editing={editing}
            journals={journals}
            metrics={metrics}
            loading={loading}
            onWidgetRemove={(id) => updateDraft(b => ({ ...b, widgets: b.widgets.filter(w => w.id !== id) }))}
            onWidgetMove={(id, dir) => updateDraft(b => {
               const idx = b.widgets.findIndex(w => w.id === id);
               if (idx === -1) return b;
               const next = [...b.widgets];
               const [item] = next.splice(idx, 1);
               next.splice(Math.max(0, Math.min(idx + dir, next.length)), 0, item);
               return { ...b, widgets: next };
            })}
            onWidgetToggleSpan={(id) => updateDraft(b => ({
              ...b,
              widgets: b.widgets.map(w => w.id === id ? { ...w, span: w.span === 1 ? 4 : 1 } : w)
            }))}
            onReorder={(ids) => updateDraft(b => ({
              ...b,
              widgets: ids.map(id => b.widgets.find(w => w.id === id)).filter(Boolean) as Board['widgets']
            }))}
          />
        </div>
      </div>

      {catalogueOpen && (
        <div className="db-modal-overlay">
          <div className="db-modal db-modal-wide">
            <div className="db-modal-head">
              <div>
                <p className="db-modal-kicker">Katalog</p>
                <h2 className="db-modal-title">Tambah Widget ke Papan</h2>
              </div>
              <button className="db-icon-btn" onClick={() => setCatalogueOpen(false)}>✕</button>
            </div>
            <div className="db-catalogue-grid" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              {WIDGET_CATALOGUE.map((item) => {
                const isAdded = currentBoard.widgets.some((w) => w.id === item.id);
                return (
                  <div key={item.id} className="db-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <b>{item.title}</b>
                    <p style={{ fontSize: 11, color: 'var(--muted)' }}>{item.description}</p>
                    <button
                      className="db-btn-primary"
                      style={{ marginTop: 'auto', opacity: isAdded ? 0.5 : 1 }}
                      disabled={isAdded}
                      onClick={() => {
                        updateDraft(b => ({ ...b, widgets: [...b.widgets, { id: item.id, span: item.defaultSpan ?? 4 }] }));
                      }}
                    >
                      {isAdded ? 'Sudah Ditambahkan' : '+ Tambah'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}