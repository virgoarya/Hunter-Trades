// frontend/src/dashboard/hooks/useBoardManager.ts
import { useCallback, useSyncExternalStore } from 'react';
import { DEFAULT_BOARD, getCatalogueItem } from '../config/widgetCatalogue';
import { Board, ActiveWidget } from '../types';

const KEY = 'ht_dashboard_boards_v1';
const SPANS = [1, 2, 3, 4, 6, 8, 12];

const uid = () => Math.random().toString(36).substring(2, 9);

interface StoreState {
  boards: Board[];
  activeId: string;
}

function normalizeWidget(raw: unknown): ActiveWidget | null {
  if (!raw || typeof raw !== 'object') return null;
  const w = raw as { id?: unknown; span?: unknown };
  if (typeof w.id !== 'string') return null;
  const meta = getCatalogueItem(w.id);
  const span = Number(w.span);
  return { id: w.id, span: SPANS.includes(span) ? span : meta?.defaultSpan ?? 4 };
}

function normalizeBoard(raw: unknown, fallbackName: string): Board {
  const b = (raw ?? {}) as { id?: string; name?: string; widgets?: unknown[] };
  const widgets = Array.isArray(b.widgets)
    ? b.widgets.map(normalizeWidget).filter((w): w is ActiveWidget => w !== null)
    : [];
  return { id: b.id || uid(), name: b.name || fallbackName, widgets };
}

const defaultWidgets = () => normalizeBoard(DEFAULT_BOARD, 'Metrik').widgets;

function migrate(state: StoreState): StoreState {
  const boards = state.boards.map((b) =>
    b.id === DEFAULT_BOARD.id && b.widgets.length === 0 ? { ...b, widgets: defaultWidgets() } : b,
  );
  return { boards: boards.length ? boards : [{ id: DEFAULT_BOARD.id, name: 'Metrik', widgets: defaultWidgets() }], activeId: state.activeId };
}

function loadState(): StoreState | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (data?.activeId && Array.isArray(data?.boards)) {
      return migrate({
        boards: data.boards.map((b: unknown) => normalizeBoard(b, 'Papan Kustom')),
        activeId: data.activeId,
      });
    }
    return null;
  } catch {
    return null;
  }
}

function saveState(state: StoreState) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

 let current: StoreState = loadState() || {
   boards: [
     { id: 'default', name: 'Metrik', widgets: defaultWidgets() },
     { id: 'perf-calendar', name: 'Kalender', widgets: [{ id: 'perf-calendar', span: 12 }] },
     { id: 'news-widget', name: 'Berita', widgets: [{ id: 'news-widget', span: 6 }] },
   ],
   activeId: 'default',
 };
let editing = false;
const listeners = new Set<() => void>();

function emit() { listeners.forEach((l) => l()); }

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function setState(updater: (s: StoreState) => StoreState) {
  const next = updater(current);
  if (next === current) return;
  current = next;
  saveState(current);
  emit();
}

const getState = () => current;
const getEditing = () => editing;

function updateActive(updater: (b: Board) => Board) {
  setState((s) => {
    const active = s.boards.find((b) => b.id === s.activeId);
    if (!active) return s;
    const updated = updater(active);
    return { ...s, boards: s.boards.map((b) => (b.id === s.activeId ? updated : b)) };
  });
}

export function useBoardManager() {
  const state = useSyncExternalStore(subscribe, getState, getState);
  const isEditing = useSyncExternalStore(subscribe, getEditing, getEditing);
  const activeBoard = state.boards.find((b) => b.id === state.activeId) || state.boards[0];

  const setActiveBoard = useCallback((id: string) => {
    setState((s) => (s.boards.some((b) => b.id === id) ? { ...s, activeId: id } : s));
  }, []);

  const addWidget = useCallback((widgetId: string, span?: number) => {
    const meta = getCatalogueItem(widgetId);
    if (!meta) return;
    updateActive((b) => {
      if (b.widgets.some((w) => w.id === widgetId)) return b;
      return { ...b, widgets: [...b.widgets, { id: widgetId, span: span ?? meta.defaultSpan ?? 4 }] };
    });
  }, []);

  const removeWidget = useCallback((widgetId: string) => {
    updateActive((b) => ({ ...b, widgets: b.widgets.filter((w) => w.id !== widgetId) }));
  }, []);

  const moveWidget = useCallback((widgetId: string, dir: number) => {
    updateActive((b) => {
      const idx = b.widgets.findIndex((w) => w.id === widgetId);
      if (idx === -1) return b;
      const next = [...b.widgets];
      const [item] = next.splice(idx, 1);
      next.splice(Math.max(0, Math.min(idx + dir, next.length)), 0, item);
      return { ...b, widgets: next };
    });
  }, []);

  const reorderWidgets = useCallback((widgetIds: string[]) => {
    updateActive((b) => ({
      ...b,
      widgets: widgetIds
        .map((id) => b.widgets.find((w) => w.id === id))
        .filter((w): w is ActiveWidget => Boolean(w)),
    }));
  }, []);

  const toggleSpan = useCallback((widgetId: string) => {
    updateActive((b) => ({
      ...b,
      widgets: b.widgets.map((w) => {
        if (w.id !== widgetId) return w;
        const meta = getCatalogueItem(w.id);
        const wide = meta?.defaultSpan ?? 6;
        return { ...w, span: w.span >= wide ? Math.max(3, Math.round(wide / 2)) : Math.min(12, Math.round(wide * 2)) };
      }),
    }));
  }, []);

  const toggleEdit = useCallback(() => {
    editing = !editing;
    emit();
  }, []);

  const resetBoard = useCallback(() => {
    updateActive((b) => ({ ...b, widgets: defaultWidgets() }));
  }, []);

  const createBoard = useCallback((name?: string) => {
    const board: Board = { id: uid(), name: name || `Papan ${current.boards.length + 1}`, widgets: defaultWidgets() };
    setState((s) => ({ ...s, boards: [...s.boards, board], activeId: board.id }));
  }, []);

  const renameBoard = useCallback((name: string) => {
    updateActive((b) => ({ ...b, name: name.trim() || b.name }));
  }, []);

  const updateBoard = useCallback((board: Board) => {
    setState((s) => ({
      ...s,
      boards: s.boards.map((b) => (b.id === board.id ? board : b)),
    }));
  }, []);

  return {
    boards: state.boards,
    activeBoard,
    activeId: state.activeId,
    setActiveBoard,
    addWidget,
    removeWidget,
    moveWidget,
    reorderWidgets,
    toggleSpan,
    editing: isEditing,
    toggleEdit,
    resetBoard,
    createBoard,
    renameBoard,
    updateBoard,
  };
}
