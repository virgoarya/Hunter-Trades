import { LAYOUT_STORAGE_KEY, DEFAULT_TEMPLATE_ID } from '../types/dashboard';

export const readLayout = () => {
  try {
    const saved = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (!saved) return { templateId: DEFAULT_TEMPLATE_ID, hidden: {} };
    const parsed = JSON.parse(saved);
    return {
      templateId: parsed.templateId || DEFAULT_TEMPLATE_ID,
      hidden: parsed.hidden && typeof parsed.hidden === 'object' ? parsed.hidden : {},
    };
  } catch {
    return { templateId: DEFAULT_TEMPLATE_ID, hidden: {} };
  }
};

export const writeLayout = (layout) => {
  localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
};