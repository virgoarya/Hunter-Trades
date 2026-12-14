import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';

interface User {
  id: string;
  discord_id?: string;
  email: string;
  role?: string;
  isDemo?: boolean;
  token?: string;
}

interface AuthContextValue {
  user: User | null;
  login: (token: string, userData: User) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_USER: User = {
  id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  discord_id: '998877665544332211',
  email: 'demo@huntertrades.local',
  role: 'admin',
  isDemo: true,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ht_token');
    if (token) {
      api.setToken(token);
      checkAuth().catch((err: Error & { name?: string; status?: number }) => {
        const isTimeout = err.name === 'AbortError' || err.name === 'Timeout';
        if (isTimeout) {
          console.warn('[Auth] Timeout verifying token - using demo session');
          setUser({ ...DEMO_USER, isDemo: true, token });
          localStorage.setItem('ht_demo_token', token);
        } else if (err.status !== 401 && err.status !== 403) {
          const demoToken = localStorage.getItem('ht_demo_token');
          if (demoToken) {
            setUser({ ...DEMO_USER, isDemo: true, token: demoToken });
          }
        } else if (err.status === 401 || err.status === 403) {
          localStorage.removeItem('ht_token');
          localStorage.removeItem('ht_demo_token');
          api.setToken(null);
          setUser(null);
        }
      });
    } else {
      const demoSession = localStorage.getItem('ht_demo_session') === 'true';
      if (demoSession) {
        setUser({ ...DEMO_USER, isDemo: true });
      }
      setLoading(false);
    }
  }, []);

  const checkAuth = async () => {
    const controller = new AbortController();
    const timeoutMs = 5000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const data = await api.get('/auth/me', undefined, { signal: controller.signal });
      clearTimeout(timeoutId);
      setUser(data);
      localStorage.removeItem('ht_demo_token');
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      const error = err as Error & { name?: string; status?: number };
      if (error.name === 'AbortError') return;
      if (error.status === 401 || error.status === 403) {
        localStorage.removeItem('ht_token');
        localStorage.removeItem('ht_demo_token');
        api.setToken(null);
        setUser(null);
      } else {
        console.error('[Auth] checkAuth failed:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const login = (token: string, userData: User) => {
    localStorage.setItem('ht_token', token);
    api.setToken(token);
    setUser(userData);
    localStorage.removeItem('ht_demo_session');
    localStorage.removeItem('ht_demo_token');
  };

  const logout = () => {
    localStorage.removeItem('ht_token');
    localStorage.removeItem('ht_demo_token');
    localStorage.removeItem('ht_demo_session');
    api.setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};