import React, { useState, useEffect } from 'react';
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
  AlertTriangle
} from 'lucide-react';

const Navbar = ({ isCollapsed, setCollapsed, isMobileOpen, setMobileOpen }) => {
  const { 
    activeTab, 
    user, 
    setUser, 
    activeProfile, 
    switchFamilyProfile,
    offlineMode, 
    toggleOfflineMode, 
    offlineQueue,
    notifications, 
    clearNotifications 
  } = useTracker();

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('wt_theme') || 'dark';
  });

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Sync theme with HTML attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('wt_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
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
        return { title: 'AI Wealth Advisor', subtitle: 'Get machine learning driven finance suggestions' };
      case 'reports':
        return { title: 'Financial Reports', subtitle: 'Download statement logs, tax estimators and PDFs' };
      case 'security':
        return { title: 'Security Settings', subtitle: 'Update passcodes, Multi-factor auth and backups' };
      default:
        return { title: 'WealthFlow Tracker', subtitle: 'Manage your personal balance sheet' };
    }
  };

  const meta = getPageMeta();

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
        {/* Network Status Toggle */}
        <button 
          onClick={toggleOfflineMode} 
          className={`btn ${offlineMode ? 'btn-danger' : 'btn-success'}`}
          title={offlineMode ? 'App is offline (click to sync)' : 'App is online'}
          style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '20px' }}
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

        {/* Currency Selector */}
        <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '2px', backgroundColor: 'var(--bg-tertiary)' }}>
          {['USD', 'EUR', 'GBP', 'JPY', 'INR'].map((curr) => (
            <button
              key={curr}
              onClick={() => setUser(prev => ({ ...prev, currency: curr }))}
              style={{
                background: user.currency === curr ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'none',
                color: user.currency === curr ? '#fff' : 'var(--text-secondary)',
                border: 'none',
                padding: '4px 8px',
                fontSize: '0.75rem',
                fontWeight: '600',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              {curr}
            </button>
          ))}
        </div>

        {/* Dark/Light Toggler */}
        <button 
          onClick={toggleTheme} 
          className="btn-icon-only" 
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notification Bell Dropdown */}
        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => {
              setNotifOpen(!notifOpen);
              setProfileDropdownOpen(false);
            }} 
            className="btn-icon-only" 
            style={{ position: 'relative' }}
          >
            <Bell size={18} />
            {notifications.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: 'var(--danger)',
                boxShadow: '0 0 10px var(--danger)'
              }} />
            )}
          </button>

          {notifOpen && (
            <div className="glass-card animate-fade-in" style={{
              position: 'absolute',
              right: 0,
              top: '48px',
              width: '320px',
              zIndex: 200,
              padding: '16px',
              boxShadow: 'var(--shadow-lg)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>Notifications ({notifications.length})</span>
                {notifications.length > 0 && (
                  <button 
                    onClick={clearNotifications}
                    style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '600' }}
                  >
                    Clear All
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    <CheckCheck size={28} style={{ margin: '0 auto 8px', color: 'var(--success)' }} />
                    No notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} style={{
                      padding: '8px',
                      borderRadius: '6px',
                      backgroundColor: 'var(--bg-tertiary)',
                      borderLeft: `3px solid ${n.type === 'danger' ? 'var(--danger)' : n.type === 'warning' ? 'var(--warning)' : 'var(--info)'}`,
                      fontSize: '0.75rem'
                    }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {n.type === 'danger' && <AlertTriangle size={12} style={{ color: 'var(--danger)', flexShrink: 0, marginTop: '2px' }} />}
                        <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{n.text}</span>
                      </div>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px', textAlign: 'right' }}>
                        {n.time}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Family Account Switcher */}
        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => {
              setProfileDropdownOpen(!profileDropdownOpen);
              setNotifOpen(false);
            }} 
            className="btn" 
            style={{ 
              backgroundColor: 'var(--bg-secondary)', 
              borderColor: 'var(--border-color)', 
              padding: '6px 12px', 
              fontSize: '0.8rem',
              display: 'flex',
              gap: '6px'
            }}
          >
            <Users size={14} />
            <span style={{ textTransform: 'capitalize' }}>{activeProfile} Mode</span>
            <ChevronDown size={12} />
          </button>

          {profileDropdownOpen && (
            <div className="glass-card animate-fade-in" style={{
              position: 'absolute',
              right: 0,
              top: '42px',
              width: '260px',
              zIndex: 200,
              padding: '16px',
              boxShadow: 'var(--shadow-lg)'
            }}>
              <span style={{ display: 'block', fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Select Family Profile
              </span>
              <div className="family-profiles-grid" style={{ gridTemplateColumns: '1fr', gap: '8px', marginTop: 0 }}>
                {user.familyMembers.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      switchFamilyProfile(m.id);
                      setProfileDropdownOpen(false);
                    }}
                    className={`family-profile-card ${activeProfile === m.id ? 'active' : ''}`}
                    style={{ flexDirection: 'row', gap: '10px', padding: '8px 12px' }}
                  >
                    <img src={m.avatar} alt={m.name} style={{ width: '30px', height: '30px', borderRadius: '50%' }} />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>{m.name}</span>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{m.type} Account</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
