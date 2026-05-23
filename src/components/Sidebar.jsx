import React from 'react';
import { useTracker } from '../context/TrackerContext';
import { 
  LayoutDashboard, 
  Briefcase, 
  ArrowLeftRight, 
  TrendingUp, 
  Target, 
  PieChart, 
  Calendar, 
  Cpu, 
  FileText, 
  Shield, 
  LogOut,
  Wallet,
  CreditCard,
  Lock
} from 'lucide-react';

const Sidebar = ({ isCollapsed, setCollapsed, isMobileOpen, setMobileOpen }) => {
  const { activeTab, setActiveTab, user, logout, isTabLocked } = useTracker();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'accounts', label: 'Accounts', icon: Briefcase },
    { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
    { id: 'investments', label: 'Investments Portfolio', icon: TrendingUp },
    { id: 'goals', label: 'Wealth Goals', icon: Target },
    { id: 'budget', label: 'Budgets Planner', icon: PieChart },
    { id: 'reminders', label: 'Reminders & Bills', icon: Calendar },
    { id: 'insights', label: 'AI Advisor', icon: Cpu },
    { id: 'reports', label: 'Statements & Reports', icon: FileText },
    { id: 'security', label: 'Security Settings', icon: Shield },
    { id: 'subscription', label: 'Subscription Plans', icon: CreditCard },
    { id: 'logout', label: 'Log Out', icon: LogOut }
  ];

  const handleNav = (tabId) => {
    if (tabId === 'logout') {
      logout();
    } else {
      setActiveTab(tabId);
    }
    setMobileOpen(false); // Close drawer on mobile click
  };

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="sidebar-logo-glow">
          <Wallet size={20} />
        </div>
        <span className="brand-text glow-text">WealthFlow</span>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          const isLocked = isTabLocked(item.id);
          
          return (
            <div
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              title={isCollapsed ? item.label : ''}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <IconComponent size={20} style={{ minWidth: '20px' }} />
                <span className="sidebar-item-text">{item.label}</span>
              </div>
              {isLocked && !isCollapsed && (
                <Lock size={12} style={{ color: 'var(--text-muted)', marginLeft: 'auto' }} />
              )}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <img 
          src={user.avatar} 
          alt={user.name} 
          className="sidebar-profile-avatar" 
        />
        <div className="sidebar-profile-info">
          <span className="sidebar-profile-name">{user.name}</span>
          {user.email && (
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', wordBreak: 'break-all', marginTop: '2px', marginBottom: '2px' }}>
              {user.email}
            </span>
          )}
          <span className="sidebar-profile-role">{user.role} Member</span>
        </div>
        {!isCollapsed && (
          <button 
            onClick={logout} 
            className="btn-icon-only" 
            style={{ marginLeft: 'auto', border: 'none', background: 'none' }}
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
