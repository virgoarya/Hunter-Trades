import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_BOARD, getCatalogueItem } from '../config/widgetCatalogue';

const KEY = 'ht_dashboard_boards_v1';

function uid() { return `b_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`; }

function normalizeBoard(b, fallbackName) {
  const widgets = Array.isArray(b?.widgets) ? b.widgets.filter((w) => w && getCatalogueItem(w.id)).map((w) => ({
    id: w.id,
    span: w.span === 2 ? 2 : 1,
  })) : [];
  return { id: b?.id || uid(), name: b?.name || fallbackName || 'Board', widgets };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const boards = Array.isArray(parsed?.boards) ? parsed.boards.map((b, i) => normalizeBoard(b, `Board ${i + 1}`)) : [];
    if (!boards.length) return null;
    const activeId = boards.some((b) => b.id === parsed.activeId) ? parsed.activeId : boards[0].id;
    return { boards, activeId };
  } catch {
    return null;
  }
}

function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

export function useBoardManager() {
  const [state, setState] = useState(() => loadState() || { boards: [normalizeBoard(DEFAULT_BOARD, 'Metrics')], activeId: DEFAULT_BOARD.id });

  useEffect(() => { saveState(state); }, [state]);

  const activeBoard = useMemo(() => state.boards.find((b) => b.id === state.activeId) || state.boards[0], [state]);

  const setActiveBoard = useCallback((id) => {
    setState((s) => (s.boards.some((b) => b.id === id) ? { ...s, activeId: id } : s));
  }, []);

  const updateActive = useCallback((updater) => {
    setState((s) => {
      const boards = s.boards.map((b) => (b.id === s.activeId ? updater(b) : b));
      return { ...s, boards };
    });
  }, []);

  const addWidget = useCallback((widgetId) => {
    const item = getCatalogueItem(widgetId);
    if (!item) return false;
    let added = false;
    updateActive((b) => {
      if (b.widgets.some((w) => w.id === widgetId)) return b;
      added = true;
      return { ...b, widgets: [...b.widgets, { id: widgetId, span: item.defaultSpan || 1 }] };
    });
    return added;
  }, [updateActive]);

  const removeWidget = useCallback((widgetId) => {
    updateActive((b) => ({ ...b, widgets: b.widgets.filter((w) => w.id !== widgetId) }));
  }, [updateActive]);

  const moveWidget = useCallback((widgetId, dir) => {
    updateActive((b) => {
      const idx = b.widgets.findIndex((w) => w.id === widgetId);
      if (idx < 0) return b;
      const next = idx + dir;
      if (next < 0 || next >= b.widgets.length) return b;
      const arr = b.widgets.slice();
      const [item] = arr.splice(idx, 1);
      arr.splice(next, 0, item);
      return { ...b, widgets: arr };
    });
  }, [updateActive]);

  const toggleSpan = useCallback((widgetId) => {
    updateActive((b) => ({
      ...b,
      widgets: b.widgets.map((w) => (w.id === widgetId ? { ...w, span: w.span === 2 ? 1 : 2 } : w)),
    }));
  }, [updateActive]);

  const resetBoard = useCallback(() => {
    updateActive((b) => ({ ...b, widgets: normalizeBoard(DEFAULT_BOARD, b.name).widgets }));
  }, [updateActive]);

  const createBoard = useCallback((name) => {
    const board = { id: uid(), name: name || `Board ${state.boards.length + 1}`, widgets: [] };
    setState((s) => ({ boards: [...s.boards, board], activeId: board.id }));
  }, [state.boards.length]);

  const renameBoard = useCallback((name) => {
    updateActive((b) => ({ ...b, name: name || b.name }));
  }, [updateActive]);

  return {
    boards: state.boards,
    activeBoard,
    activeId: state.activeId,
    setActiveBoard,
    addWidget,
    removeWidget,
    moveWidget,
    toggleSpan,
    resetBoard,
    createBoard,
    renameBoard,
  };
}
