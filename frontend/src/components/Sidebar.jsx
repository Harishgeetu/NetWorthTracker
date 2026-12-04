import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  Lock,
  User as UserIcon,
  ShieldAlert,
} from 'lucide-react';

const Sidebar = ({ isCollapsed, isMobileOpen, setMobileOpen }) => {
  const { setActiveTab, user, logout, isTabLocked } = useTracker();
  const navigate = useNavigate();
  const location = useLocation();

  const currentPathTab = location.pathname.replace('/', '') || 'dashboard';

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
    { id: 'profile', label: 'User Profile', icon: UserIcon },
    ...(user.role === 'Admin'
      ? [{ id: 'admin', label: 'Admin Dashboard', icon: ShieldAlert }]
      : []),
    { id: 'logout', label: 'Log Out', icon: LogOut },
  ];

  const handleNav = (tabId) => {
    if (tabId === 'logout') {
      logout().then(() => navigate('/login'));
    } else {
      setActiveTab(tabId);
      navigate(`/${tabId}`);
    }
    setMobileOpen(false);
  };

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'WF')}&background=4f46e5&color=fff`;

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
          const isActive = currentPathTab === item.id;
          const isLockedItem = isTabLocked(item.id);

          return (
            <div
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              title={isCollapsed ? item.label : ''}
            >
              <IconComponent size={20} style={{ width: '20px', height: '20px' }} />
              <span className="sidebar-item-text">{item.label}</span>
              {isLockedItem && !isCollapsed && (
                <Lock size={12} className="sidebar-item-locked" />
              )}
            </div>
          );
        })}
      </nav>

      <div
        className="sidebar-footer"
        style={{ cursor: 'pointer' }}
        onClick={() => handleNav('profile')}
        title="Open User Profile"
      >
        <img
          src={user.avatar || fallbackAvatar}
          alt={user.name}
          className="sidebar-profile-avatar"
        />
        <div className="sidebar-profile-info">
          <span className="sidebar-profile-name">{user.name}</span>
          {user.email && (
            <span className="sidebar-profile-email">{user.email}</span>
          )}
          <span className="sidebar-profile-role">{user.role} Member</span>
        </div>
        {!isCollapsed && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNav('logout');
            }}
            className="btn-icon-only sidebar-logout-btn"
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
