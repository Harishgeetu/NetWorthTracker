import React, { useState } from 'react';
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
import { Lock, Sparkles } from 'lucide-react';

const TAB_NAMES = {
  investments: 'Investments Portfolio',
  goals: 'Wealth Goals',
  budget: 'Budgets Planner',
  reminders: 'Reminders & Bills',
  insights: 'AI Advisor',
  reports: 'Statements & Reports',
  security: 'Security Settings'
};

const LockedScreen = ({ tabId, onGoToSubscription }) => {
  const tabName = TAB_NAMES[tabId] || 'Premium Feature';
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      textAlign: 'center',
      padding: '40px 20px',
      animation: 'scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
    }}>
      <div style={{
        backgroundColor: 'rgba(245, 158, 11, 0.08)',
        border: '1px solid rgba(245, 158, 11, 0.2)',
        borderRadius: '50%',
        width: '80px',
        height: '80px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '24px',
        color: '#f59e0b',
        boxShadow: '0 0 20px rgba(245, 158, 11, 0.1)'
      }}>
        <Lock size={32} />
      </div>

      <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '12px', color: 'var(--text-primary)' }}>
        Upgrade to Unlock Feature
      </h2>
      
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '440px', lineHeight: '1.5', marginBottom: '28px' }}>
        The <strong>{tabName}</strong> module is locked under your current subscription tier. To access this and other advanced wealth analytics tools, please upgrade your plan.
      </p>

      <button 
        onClick={onGoToSubscription}
        className="btn btn-primary"
        style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '8px' }}
      >
        <Sparkles size={16} />
        <span>View Subscription Plans</span>
      </button>
    </div>
  );
};

function AppContent() {
  const { isLocked, activeTab, setActiveTab, isTabLocked } = useTracker();
  
  // Collapse and Mobile Nav state control
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Landing page navigation states
  const [landingView, setLandingView] = useState(true);
  const [initialRegisterMode, setInitialRegisterMode] = useState(false);

  if (isLocked) {
    if (landingView) {
      return (
        <LandingPage 
          onNavigateToAuth={(isRegister) => {
            setInitialRegisterMode(isRegister);
            setLandingView(false);
          }} 
        />
      );
    }
    return (
      <AuthScreen 
        initialRegisterMode={initialRegisterMode} 
        onBackToLanding={() => setLandingView(true)} 
      />
    );
  }

  const renderActiveTab = () => {
    if (isTabLocked(activeTab)) {
      return (
        <LockedScreen 
          tabId={activeTab} 
          onGoToSubscription={() => setActiveTab('subscription')} 
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'accounts':
        return <AccountManager />;
      case 'transactions':
        return <Transactions />;
      case 'investments':
        return <Investments />;
      case 'goals':
        return <Goals />;
      case 'budget':
        return <BudgetPlanner />;
      case 'reminders':
        return <Reminders />;
      case 'insights':
        return <AIAdvisor />;
      case 'reports':
        return <Reports />;
      case 'security':
        return <SecuritySettings />;
      case 'subscription':
        return <Subscription />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className={`app-container ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Drawer menu */}
      <Sidebar 
        isCollapsed={sidebarCollapsed} 
        setCollapsed={setSidebarCollapsed}
        isMobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />

      {/* Main Content Pane */}
      <div className="main-wrapper">
        <Navbar 
          isCollapsed={sidebarCollapsed} 
          setCollapsed={setSidebarCollapsed}
          isMobileOpen={mobileSidebarOpen}
          setMobileOpen={setMobileSidebarOpen}
        />
        
        <main className="content-body">
          {renderActiveTab()}
        </main>
      </div>
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;
