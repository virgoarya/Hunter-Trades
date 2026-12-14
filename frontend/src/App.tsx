import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import WorkspaceShell from './components/layout/WorkspaceShell';
import Workspace from './pages/Workspace';
import AnalyticsDashboard from './dashboard/AnalyticsDashboard';
import Charts from './pages/Charts';
import SuperChart from './pages/SuperChart';
import JournalNew from './pages/JournalNew';
import JournalDetail from './pages/JournalDetail';
import Alerts from './pages/Alerts';
import RiskDashboard from './pages/RiskDashboard';
import Community from './pages/Community';
import Tier from './pages/Tier';
import Subscription from './pages/Subscription';
import AdminDashboard from './pages/AdminDashboard';
import ShareView from './pages/ShareView';
import DeployPage from './pages/DeployPage';
import TierGuide from './pages/TierGuide';

function AuthLoading() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'var(--color-bg, #0b0f19)',
        color: 'white',
      }}
    >
      Memuat...
    </div>
  );
}

// Home router: if logged in show Workspace inside WorkspaceShell, else show LandingPage
function HomeRouter() {
  const { user, loading } = useAuth();
  if (loading) return <AuthLoading />;
  return user ? <WorkspaceShell /> : <LandingPage />;
}

function RequireAuth({ children }: { children: React.ReactElement }) {
  const { user, loading } = useAuth();
  if (loading) return <AuthLoading />;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public / Auth Aware Root */}
      <Route path="/" element={<HomeRouter />}>
        <Route index element={<Workspace />} />
        <Route path="workspace" element={<Workspace />} />
      </Route>
      <Route path="/app" element={<HomeRouter />}>
        <Route index element={<Workspace />} />
        <Route path="home" element={<Navigate to="/app" replace />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/share/:token" element={<ShareView />} />
      
      {/* Protected Routes - wrapped by WorkspaceShell */}
      <Route element={<RequireAuth><WorkspaceShell /></RequireAuth>}>
        <Route path="/app/dashboard" element={<AnalyticsDashboard />} />
        <Route path="/app/dashboard/:view" element={<AnalyticsDashboard />} />
        <Route path="/app/reports" element={<RiskDashboard />} />
        <Route path="/app/reports/:category" element={<RiskDashboard />} />
        <Route path="/app/journals" element={<Navigate to="/app/journals/new" replace />} />
        <Route path="/app/journals/new" element={<JournalNew />} />
        <Route path="/app/journals/:id" element={<JournalDetail />} />
        <Route path="/app/alerts" element={<Alerts />} />
        <Route path="/app/alerts/:id" element={<Alerts />} />
        <Route path="/app/community" element={<Community />} />
        <Route path="/app/charts" element={<Charts />} />
        <Route path="/app/superchart" element={<SuperChart />} />
        <Route path="/app/tier" element={<Tier />} />
        <Route path="/app/subscription" element={<Subscription />} />
        <Route path="/app/admin" element={<AdminDashboard />} />
        <Route path="/app/deploy" element={<DeployPage />} />
        <Route path="/app/tier-guide" element={<TierGuide />} />
        <Route path="/app/settings" element={<Workspace />} />
        <Route path="/app/upgrade" element={<Tier />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}