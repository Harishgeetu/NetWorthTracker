import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useTracker } from './context/TrackerContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import AuthScreen from './components/AuthScreen';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import AccountManager from './components/AccountManager';
import Transactions from './components/Transactions';
import Investments from './components/Investments';
import Goals from './components/Goals';
import BudgetPlanner from './components/BudgetPlanner';
import Reminders from './components/Reminders';
import AIAdvisor from './components/AIAdvisor';
import Reports from './components/Reports';
import SecuritySettings from './components/SecuritySettings';
import Subscription from './components/Subscription';
import UserProfile from './components/UserProfile';
import AdminDashboard from './components/AdminDashboard';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

function AppShell({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className={`app-container ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        isCollapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        isMobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />
      <div className="main-wrapper">
        <Navbar
          isCollapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          isMobileOpen={mobileSidebarOpen}
          setMobileOpen={setMobileSidebarOpen}
        />
        <main className="content-body">{children}</main>
      </div>
    </div>
  );
}

function PublicLanding() {
  const { isLocked, authLoading } = useTracker();
  const navigate = useNavigate();

  if (!authLoading && !isLocked) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <LandingPage
      onNavigateToAuth={(isRegister) => {
        navigate(isRegister ? '/register' : '/login');
      }}
    />
  );
}

function PublicAuth({ initialMode }) {
  const { isLocked, authLoading, user } = useTracker();
  const navigate = useNavigate();

  if (!authLoading && !isLocked && initialMode !== 'reset') {
    return <Navigate to={user.role === 'Admin' && initialMode === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return (
    <AuthScreen
      initialMode={initialMode}
      initialRegisterMode={initialMode === 'register'}
      onBackToLanding={() => navigate('/')}
    />
  );
}

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<PublicLanding />} />
      <Route path="/login" element={<PublicAuth initialMode="login" />} />
      <Route path="/admin-login" element={<PublicAuth initialMode="admin" />} />
      <Route path="/register" element={<PublicAuth initialMode="register" />} />
      <Route path="/forgot-password" element={<PublicAuth initialMode="forgot" />} />
      <Route path="/reset-password" element={<PublicAuth initialMode="reset" />} />

      {/* Protected Authenticated Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppShell><Dashboard /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/accounts"
        element={
          <ProtectedRoute>
            <AppShell><AccountManager /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transactions"
        element={
          <ProtectedRoute>
            <AppShell><Transactions /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/investments"
        element={
          <ProtectedRoute>
            <AppShell><Investments /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/goals"
        element={
          <ProtectedRoute>
            <AppShell><Goals /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/budget"
        element={
          <ProtectedRoute>
            <AppShell><BudgetPlanner /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reminders"
        element={
          <ProtectedRoute>
            <AppShell><Reminders /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/insights"
        element={
          <ProtectedRoute>
            <AppShell><AIAdvisor /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <AppShell><Reports /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/security"
        element={
          <ProtectedRoute>
            <AppShell><SecuritySettings /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/subscription"
        element={
          <ProtectedRoute>
            <AppShell><Subscription /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AppShell><UserProfile /></AppShell>
          </ProtectedRoute>
        }
      />

      {/* Admin-Only Protected Route */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AppShell><AdminDashboard /></AppShell>
          </AdminRoute>
        }
      />

      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
