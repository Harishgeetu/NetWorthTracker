import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';

export const ProtectedRoute = ({ children }) => {
  const { isLocked, authLoading } = useTracker();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="auth-container">
        <div className="glass-card" style={{ textAlign: 'center', maxWidth: '360px' }}>
          <div className="auth-logo" style={{ margin: '0 auto 16px' }}>
            <Lock size={24} />
          </div>
          <h3 style={{ marginBottom: '8px', fontFamily: 'var(--font-heading)' }}>Restoring Secure Session</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Verifying your session with MongoDB...
          </p>
        </div>
      </div>
    );
  }

  if (isLocked) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export const AdminRoute = ({ children }) => {
  const { isLocked, authLoading, user, setActiveTab } = useTracker();
  const location = useLocation();
  const navigate = useNavigate();

  if (authLoading) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Verifying administrator privileges...</p>
      </div>
    );
  }

  if (isLocked) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.role !== 'Admin') {
    return (
      <div className="locked-screen-content">
        <div className="locked-screen-icon" style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.08)' }}>
          <ShieldAlert size={34} />
        </div>
        <h2 className="locked-screen-title">Admin Access Restricted</h2>
        <p className="locked-screen-text">
          You are signed in as <strong>{user.email}</strong> ({user.role}). Only authorized Administrators can access platform-wide user analytics and session logs.
        </p>
        <button
          onClick={() => {
            setActiveTab('dashboard');
            navigate('/dashboard');
          }}
          className="btn btn-primary"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return children;
};
