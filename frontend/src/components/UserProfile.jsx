import React, { useState, useEffect } from 'react';
import { useTracker } from '../context/TrackerContext';
import { userApi } from '../services/api';
import {
  User as UserIcon,
  Phone,
  Briefcase,
  Globe,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Clock,
  Save,
  Award,
} from 'lucide-react';

const formatDateTime = (val) => {
  if (!val) return 'Never';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
};

const formatDuration = (seconds) => {
  const s = Math.max(0, Number(seconds) || 0);
  if (s < 60) return `${s}s`;
  const mins = Math.floor(s / 60);
  const remS = s % 60;
  if (mins < 60) return `${mins}m ${remS}s`;
  const hrs = Math.floor(mins / 60);
  const remM = mins % 60;
  return `${hrs}h ${remM}m`;
};

const UserProfile = () => {
  const { user, setUser, changePassword } = useTracker();

  const [draft, setDraft] = useState({});
  const form = {
    name: draft.name ?? user.name ?? '',
    phone: draft.phone ?? user.phone ?? '',
    occupation: draft.occupation ?? user.occupation ?? '',
    country: draft.country ?? user.country ?? '',
    bio: draft.bio ?? user.bio ?? '',
    avatar: draft.avatar ?? user.avatar ?? '',
    currency: draft.currency ?? user.currency ?? 'USD',
    mfaEnabled: draft.mfaEnabled ?? Boolean(user.mfaEnabled),
  };
  const setForm = (next) => setDraft(next);

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loginHistory, setLoginHistory] = useState([]);
  const [recordCounts, setRecordCounts] = useState(user.recordCounts || null);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await userApi.getProfile();
        if (!active) return;
        setLoginHistory(res.loginHistory || []);
        if (res.user?.recordCounts) {
          setRecordCounts(res.user.recordCounts);
        }
      } catch (err) {
        console.error('Failed to load profile history:', err);
      } finally {
        if (active) setLoadingDetails(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    const res = await setUser(form);
    if (res.success) {
      setStatusMessage({ type: 'success', text: 'Profile saved to MongoDB successfully.' });
    } else {
      setStatusMessage({ type: 'danger', text: res.error || 'Failed to update profile.' });
    }
    setSaving(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setStatusMessage(null);
    if (pwdForm.newPassword.length < 6) {
      setStatusMessage({ type: 'danger', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setStatusMessage({ type: 'danger', text: 'New passwords do not match.' });
      return;
    }

    setSavingPwd(true);
    const res = await changePassword(pwdForm.currentPassword, pwdForm.newPassword);
    setSavingPwd(false);
    if (res.success) {
      setStatusMessage({ type: 'success', text: 'Password updated in MongoDB successfully.' });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      setStatusMessage({ type: 'danger', text: res.error });
    }
  };

  return (
    <div className="animate-fade-in">
      {statusMessage && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '20px',
            fontSize: '0.85rem',
            backgroundColor:
              statusMessage.type === 'success'
                ? 'rgba(34, 197, 94, 0.1)'
                : 'rgba(248, 113, 113, 0.1)',
            border: `1px solid ${
              statusMessage.type === 'success'
                ? 'rgba(34, 197, 94, 0.3)'
                : 'rgba(248, 113, 113, 0.3)'
            }`,
            color: statusMessage.type === 'success' ? 'var(--success)' : 'var(--danger)',
          }}
        >
          {statusMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className="grid-main">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Edit Profile Form */}
          <div className="glass-card">
            <div className="glass-card-header">
              <h2 className="glass-card-title">
                <UserIcon size={18} style={{ color: 'var(--accent-primary)' }} />
                <span>Personal Profile & Preferences</span>
              </h2>
              <span className={`badge ${user.role === 'Admin' ? 'badge-warning' : 'badge-info'}`}>
                {user.role} Account
              </span>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid-cols-2" style={{ marginBottom: '16px', gap: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-input" value={user.email} disabled style={{ opacity: 0.7 }} />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Phone Number</label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={14} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      className="form-input"
                      style={{ paddingLeft: '36px' }}
                      placeholder="+1 (555) 000-0000"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Occupation</label>
                  <div style={{ position: 'relative' }}>
                    <Briefcase size={14} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      className="form-input"
                      style={{ paddingLeft: '36px' }}
                      placeholder="Software Engineer, Investor..."
                      value={form.occupation}
                      onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Country / Region</label>
                  <div style={{ position: 'relative' }}>
                    <Globe size={14} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      className="form-input"
                      style={{ paddingLeft: '36px' }}
                      placeholder="United States, India, UK..."
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Default Display Currency</label>
                  <select
                    className="form-select"
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="JPY">JPY (¥)</option>
                    <option value="INR">INR (₹)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Avatar Image URL</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://..."
                  value={form.avatar}
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Bio / Financial Goal Summary</label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Tell us about your wealth-building objectives..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={15} />
                  <span>{saving ? 'Saving to MongoDB...' : 'Save Profile Changes'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="glass-card">
            <div className="glass-card-header">
              <h2 className="glass-card-title">
                <KeyRound size={18} style={{ color: 'var(--warning)' }} />
                <span>Change Password</span>
              </h2>
            </div>

            <form onSubmit={handlePasswordChange}>
              <div className="grid-cols-3" style={{ gap: '14px', marginBottom: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    className="form-input"
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-input"
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className="form-input"
                    value={pwdForm.confirmPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-secondary" disabled={savingPwd}>
                  <KeyRound size={14} />
                  <span>{savingPwd ? 'Updating...' : 'Update Password'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Account Metadata & Session History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card">
            <div className="glass-card-header">
              <h2 className="glass-card-title">
                <ShieldCheck size={18} style={{ color: 'var(--success)' }} />
                <span>Account Diagnostics</span>
              </h2>
              <span className="badge badge-success">MongoDB Auth</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>User ID</span>
                <code style={{ color: 'var(--text-primary)', fontSize: '0.75rem' }}>{user.id || '—'}</code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subscription Plan</span>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-primary)' }}>
                  <Award size={14} /> {user.plan}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Registered On</span>
                <span>{formatDateTime(user.createdAt)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Last Login</span>
                <span>{formatDateTime(user.lastLoginAt)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Last Logout</span>
                <span>{formatDateTime(user.lastLogoutAt)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Last Active</span>
                <span>{formatDateTime(user.lastActiveAt)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Total Logins</span>
                <strong>{user.totalLogins || 0}</strong>
              </div>
              {recordCounts && (
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Saved MongoDB Records</span>
                  <strong style={{ color: 'var(--success)' }}>{recordCounts.totalRecordsSubmitted}</strong>
                </div>
              )}
            </div>
          </div>

          <div className="glass-card">
            <div className="glass-card-header">
              <h2 className="glass-card-title">
                <Clock size={18} style={{ color: 'var(--accent-secondary)' }} />
                <span>Your Recent Sessions</span>
              </h2>
            </div>

            {loadingDetails ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Loading login history...</p>
            ) : loginHistory.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No login sessions recorded yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '280px', overflowY: 'auto' }}>
                {loginHistory.map((sess) => (
                  <div
                    key={sess._id || sess.sessionId}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.78rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <strong style={{ textTransform: 'capitalize' }}>
                        {(sess.authType || 'user_login').replace('_', ' ')}
                      </strong>
                      <span className={`badge ${sess.isActive ? 'badge-success' : 'badge-info'}`} style={{ fontSize: '0.65rem' }}>
                        {sess.status}
                      </span>
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>Login: {formatDateTime(sess.loginAt)}</div>
                    {sess.logoutAt && (
                      <div style={{ color: 'var(--text-muted)' }}>Logout: {formatDateTime(sess.logoutAt)}</div>
                    )}
                    {typeof sess.durationSeconds === 'number' && (
                      <div style={{ color: 'var(--text-muted)' }}>Duration: {formatDuration(sess.durationSeconds)}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
