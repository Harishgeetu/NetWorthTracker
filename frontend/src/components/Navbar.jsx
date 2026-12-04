import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTracker } from '../context/TrackerContext';
import {
  Bell,
  Menu,
  Sun,
  Moon,
  Wifi,
  WifiOff,
  Users,
  ChevronDown,
  CheckCheck,
  AlertTriangle,
  User as UserIcon,
} from 'lucide-react';

const Navbar = ({ isCollapsed, setCollapsed, isMobileOpen, setMobileOpen }) => {
  const {
    user,
    setUser,
    activeProfile,
    switchFamilyProfile,
    offlineMode,
    toggleOfflineMode,
    offlineQueue,
    notifications,
    clearNotifications,
  } = useTracker();

  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = location.pathname.replace('/', '') || 'dashboard';

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('wt_theme') || 'dark';
  });

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('wt_theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const getPageMeta = () => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'Financial Dashboard', subtitle: 'Real-time overview of your wealth and assets' };
      case 'accounts':
        return { title: 'Account Management', subtitle: 'Manage checking, savings, real estate and debts' };
      case 'transactions':
        return { title: 'Transaction Records', subtitle: 'Track income, expenses, budgets and scans' };
      case 'investments':
        return { title: 'Investment Portfolios', subtitle: 'Monitor stock prices, crypto and overall gains' };
      case 'goals':
        return { title: 'Financial Wealth Goals', subtitle: 'Target savings plans and track milestones' };
      case 'budget':
        return { title: 'Budgets & Allocations', subtitle: 'Define monthly category spending safety nets' };
      case 'reminders':
        return { title: 'Bill Dues & Reminders', subtitle: 'Check upcoming utility bills and active EMIs' };
      case 'insights':
        return { title: 'AI Wealth Advisor', subtitle: 'Get intelligent finance suggestions from your ledger' };
      case 'reports':
        return { title: 'Financial Reports', subtitle: 'Download statement logs, tax estimators and PDFs' };
      case 'security':
        return { title: 'Security Settings', subtitle: 'Update passcodes, Multi-factor auth and backups' };
      case 'subscription':
        return { title: 'Subscription Plans', subtitle: 'Manage your WealthFlow membership tier' };
      case 'profile':
        return { title: 'User Profile', subtitle: 'Manage your MongoDB profile, verification, and security' };
      case 'admin':
        return { title: 'Admin Dashboard', subtitle: 'Real-time MongoDB user statistics, sessions & login history' };
      default:
        return { title: 'WealthFlow Tracker', subtitle: 'Manage your personal balance sheet' };
    }
  };

  const meta = getPageMeta();
  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'WF')}&background=4f46e5&color=fff`;

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          onClick={() => {
            setCollapsed(!isCollapsed);
            setMobileOpen(!isMobileOpen);
          }}
          className="sidebar-toggle-btn"
          aria-label="Toggle Sidebar"
        >
          <Menu size={20} />
        </button>
        <div className="page-title-container">
          <h1 className="page-title">{meta.title}</h1>
          <span className="page-subtitle">{meta.subtitle}</span>
        </div>
      </div>

      <div className="navbar-right">
        <button
          onClick={toggleOfflineMode}
          className={`btn ${offlineMode ? 'btn-danger' : 'btn-success'}`}
          title={offlineMode ? 'App is offline (click to sync)' : 'App is online'}
        >
          {offlineMode ? (
            <>
              <WifiOff size={14} />
              <span>Offline ({offlineQueue.length})</span>
            </>
          ) : (
            <>
              <Wifi size={14} />
              <span>Online</span>
            </>
          )}
        </button>

        <div className="currency-selector">
          {['USD', 'EUR', 'GBP', 'JPY', 'INR'].map((curr) => (
            <button
              key={curr}
              onClick={() => setUser({ currency: curr })}
              className={`currency-btn ${user.currency === curr ? 'active' : ''}`}
            >
              {curr}
            </button>
          ))}
        </div>

        <button
          onClick={toggleTheme}
          className="btn-icon-only"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            onClick={() => {
              setNotifOpen(!notifOpen);
              setProfileDropdownOpen(false);
            }}
            className="btn-icon-only"
            style={{ position: 'relative' }}
          >
            <Bell size={18} />
            {notifications.length > 0 && <span className="notification-badge" />}
          </button>

          {notifOpen && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <span>Notifications ({notifications.length})</span>
                {notifications.length > 0 && (
                  <button onClick={clearNotifications} className="clear-btn">
                    Clear All
                  </button>
                )}
              </div>
              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="empty-notifications">
                    <CheckCheck size={28} style={{ margin: '0 auto 8px', color: 'var(--success)' }} />
                    No notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`notification-item notification-${n.type}`}>
                      {n.type === 'danger' && <AlertTriangle size={12} className="notification-icon" />}
                      <span className="notification-text">{n.text}</span>
                      <span className="notification-time">{n.time}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div ref={profileRef} style={{ position: 'relative' }}>
          <button
            onClick={() => {
              setProfileDropdownOpen(!profileDropdownOpen);
              setNotifOpen(false);
            }}
            className="btn btn-secondary profile-btn"
          >
            <Users size={14} />
            <span>{activeProfile} Mode</span>
            <ChevronDown size={12} />
          </button>

          {profileDropdownOpen && (
            <div className="profile-dropdown">
              <span className="dropdown-header">Select Family Profile</span>
              <div className="profile-grid">
                {(user.familyMembers || []).map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      switchFamilyProfile(m.id);
                      setProfileDropdownOpen(false);
                    }}
                    className={`profile-item ${activeProfile === m.id ? 'active' : ''}`}
                  >
                    <img src={m.avatar || fallbackAvatar} alt={m.name} className="profile-avatar" />
                    <div>
                      <span className="profile-name">{m.name}</span>
                      <span className="profile-type">{m.type} Account</span>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '10px', paddingTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    navigate('/profile');
                  }}
                  className="btn btn-primary w-full"
                  style={{ padding: '8px 12px', fontSize: '0.78rem' }}
                >
                  <UserIcon size={14} />
                  <span>Manage My Profile</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
