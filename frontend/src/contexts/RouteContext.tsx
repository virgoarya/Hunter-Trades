import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Type definitions for Route Config
type RouteConfig = {
  name: string;
  label: string;
  icon?: React.ReactNode;
  context: string;
};

type RouteState = {
  currentPath: string;
  currentName: string;
  currentLabel: string;
  context: string;
  matchedRoute: RouteConfig | null;
};

type RouteContextValue = {
  currentPath: string;
  currentName: string;
  currentLabel: string;
  context: string;
  matchedRoute: RouteConfig | null;
  isRoute: (routeName: string) => boolean;
  isInRoute: (routePrefix: string) => boolean;
};

const RouteContext = createContext<RouteContextValue | null>(null);

// Route configuration with proper typing
const ROUTE_CONFIG: Record<string, RouteConfig> = {
  '/': { name: 'workspace', label: 'Workspace', icon: null, context: 'main' },
  '/app/dashboard': { name: 'dashboard', label: 'Dashboard', icon: null, context: 'analytics' },
  '/app/journals': { name: 'journal', label: 'Jurnal', icon: null, context: 'journal' },
  '/app/alerts': { name: 'alerts', label: 'Alert', icon: null, context: 'alerts' },
  '/app/reports': { name: 'risk', label: 'Risk', icon: null, context: 'risk' },
  '/app/subscription': { name: 'subscription', label: 'Akun', icon: null, context: 'account' },
};

export function RouteProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [routeState, setRouteState] = useState<RouteState>({
    currentPath: location.pathname,
    currentName: 'workspace',
    currentLabel: 'Workspace',
    context: 'main',
    matchedRoute: ROUTE_CONFIG['/'] || null,
  });

  useEffect(() => {
    const path = location.pathname;
    const segments = path.split('/').filter(Boolean);
    
    let matched: RouteConfig | null = ROUTE_CONFIG[path] || null;
    if (!matched) {
      for (const [routePath, routeConfig] of Object.entries(ROUTE_CONFIG)) {
        if (path.startsWith(routePath) || routePath === '/') {
          matched = routeConfig;
        }
      }
    }
    if (!matched) matched = ROUTE_CONFIG['/'];
    
    setRouteState({
      currentPath: path,
      currentName: matched.name,
      currentLabel: matched.label,
      context: matched.context,
      matchedRoute: matched,
    });
  }, [location.pathname]);

  const value = useMemo<RouteContextValue>(() => ({
    currentPath: routeState.currentPath,
    currentName: routeState.currentName,
    currentLabel: routeState.currentLabel,
    context: routeState.context,
    matchedRoute: routeState.matchedRoute,
    isRoute: (routeName: string) => routeState.currentName === routeName,
    isInRoute: (routePrefix: string) => routeState.currentPath.startsWith(routePrefix),
  }), [routeState]);

  return (
    <RouteContext.Provider value={value}>
      {children}
    </RouteContext.Provider>
  );
}

export function useRouteState() {
  const ctx = useContext(RouteContext);
  if (!ctx) throw new Error('useRouteState must be used within RouteProvider');
  return ctx;
}