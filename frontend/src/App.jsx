import { Routes, Route, Navigate } from 'react-router-dom';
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
import BottomNav from './components/BottomNav';
import TrialGate from './components/TrialGate';
import { api } from '@/utils/api';
import Calculators from './pages/Calculators';
import TradingPlans from './pages/TradingPlans';
import Charts from './pages/Charts';
import Backtester from './pages/Backtester';
import Workspace from './pages/Workspace';

function Layout({ children }) {
  return (
    <div style={{ paddingBottom: '70px' }}>
      <TrialGate />
      {children}
      <BottomNav />
    </div>
  );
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
            <Workspace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <AnalyticsDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/classic"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/journal/new"
        element={
          <ProtectedRoute>
            <Layout>
              <JournalNew />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/journal/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <JournalDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tier"
        element={
          <ProtectedRoute>
            <Layout>
              <Tier />
            </Layout>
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
            <Layout>
              <Community />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/trading-plans"
        element={
          <ProtectedRoute>
            <Layout>
              <TradingPlans />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/alerts"
        element={
          <ProtectedRoute>
            <Layout>
              <Alerts />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/subscription"
        element={
          <ProtectedRoute>
            <Layout>
              <Subscription />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <Layout>
              <AdminDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/risk"
        element={
          <ProtectedRoute>
            <Layout>
              <RiskDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/calculators"
        element={
          <ProtectedRoute>
            <Layout>
              <Calculators />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/charts"
        element={
          <ProtectedRoute>
            <Layout>
              <Charts />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/backtester"
        element={
          <ProtectedRoute>
            <Layout>
              <Backtester />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/deploy"
        element={
          <ProtectedRoute>
            <Layout>
              <DeployPage />
            </Layout>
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
