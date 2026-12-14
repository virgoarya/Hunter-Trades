import React from 'react';
import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';

const Ctx = createContext<{
  plan: 'pro' | 'free';
  isPro: boolean;
  setPlan: (plan: 'pro' | 'free') => void;
  togglePlan: () => void;
  upgradeOpen: boolean;
  openUpgrade: () => void;
  closeUpgrade: () => void;
} | null>(null);
const KEY = 'ht_plan_v1';

export function PlanProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<'pro' | 'free'>(() => {
    try { return localStorage.getItem(KEY) === 'pro' ? 'pro' : 'free'; } catch { return 'free'; }
  });
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  useEffect(() => { try { localStorage.setItem(KEY, plan); } catch {} }, [plan]);

  const value = useMemo(() => ({
    plan,
    isPro: plan === 'pro',
    setPlan,
    togglePlan: () => setPlan((p) => (p === 'pro' ? 'free' as const : 'pro' as const)),
    upgradeOpen,
    openUpgrade: () => setUpgradeOpen(true),
    closeUpgrade: () => setUpgradeOpen(false),
  }), [plan, upgradeOpen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlan() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePlan must be used inside PlanProvider');
  return v;
}