import { useState, useEffect } from 'react';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import AnalyticsDashboard from './dashboard/AnalyticsDashboard';
import JournalNew from './pages/JournalNew';
import JournalDetail from './pages/JournalDetail';
import Analytics from './pages/Analytics';
import Alerts from './pages/Alerts';
import Tier from './pages/Tier';
import TierGuide from './pages/TierGuide';
import Subscription from './pages/Subscription';
import RiskDashboard from './pages/RiskDashboard';
import AdminDashboard from './pages/AdminDashboard';
import DeployPage from './pages/DeployPage';
import Community from './pages/Community';
import ShareView from './pages/ShareView';
import TrialGate from './components/TrialGate';
import AppShell from './components/layout/AppShell';
import { api } from '@/utils/api';
import Calculators from './pages/Calculators';
import TradingPlans from './pages/TradingPlans';
import Charts from './pages/Charts';
import Backtester from './pages/Backtester';
import Workspace from './pages/Workspace';

function AppShellLayout({ children }) {
  return (
    <AppShell>
      <TrialGate>{children}</TrialGate>
    </AppShell>
  );
}

// /workspace punya navigasi sendiri (.ws-shell), jadi hanya perlu TrialGate.
function WorkspaceLayout({ children }) {
  return <TrialGate>{children}</TrialGate>;
}

function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('ht_token');

    const checkAuth = async () => {
      if (token) {
        try {
          const data = await api.get('/auth/me');
          setAuthenticated(Boolean(data && data.id));
        } catch {
          localStorage.removeItem('ht_token');
          setAuthenticated(false);
        }
      }

      setLoading(false);
    };

    checkAuth();
  }, []);

  if (loading) return <div className="loader">Loading...</div>;

  return authenticated ? children : <Navigate to="/login" replace />;
}

function PublicHome() {
  const token = localStorage.getItem('ht_token');
  return token ? <Navigate to="/workspace" replace /> : <LandingPage />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PublicHome />} />
      <Route
        path="/workspace"
        element={
          <ProtectedRoute>
            <WorkspaceLayout>
              <Workspace />
            </WorkspaceLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <AnalyticsDashboard />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/classic"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <Dashboard />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/journal/new"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <JournalNew />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/journal/:id"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <JournalDetail />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tier"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <Tier />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tier-guide"
        element={<TierGuide />}
      />
      <Route
        path="/community"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <Community />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trading-plans"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <TradingPlans />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/alerts"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <Alerts />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/subscription"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <Subscription />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <AdminDashboard />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/risk"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <RiskDashboard />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/calculators"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <Calculators />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/charts"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <Charts />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/backtester"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <Backtester />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/deploy"
        element={
          <ProtectedRoute>
            <AppShellLayout>
              <DeployPage />
            </AppShellLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/share/:token"
        element={<ShareView />}
      />
    </Routes>
  );
}
