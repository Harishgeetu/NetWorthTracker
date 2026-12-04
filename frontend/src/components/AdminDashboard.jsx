import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../services/api';
import {
  Users,
  UserCheck,
  Activity,
  LogOut,
  Search,
  RefreshCw,
  Eye,
  X,
  Database,
  Clock,
  Shield,
  Mail,
  AlertCircle,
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

const AdminDashboard = () => {
  const [subTab, setSubTab] = useState('users'); // users | active | history | activity
  const [stats, setStats] = useState(null);
  const [activeWindowMinutes, setActiveWindowMinutes] = useState(5);
  const [users, setUsers] = useState([]);
  const [activeUsers, setActiveUsers] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [historyStatusFilter, setHistoryStatusFilter] = useState('all');

  // User Details Modal
  const [selectedUserDetails, setSelectedUserDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, activeRes, historyRes, auditRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getUsers({
          search,
          role: roleFilter,
          status: statusFilter,
          plan: planFilter,
        }),
        adminApi.getActiveUsers(),
        adminApi.getLoginHistory({
          search,
          status: historyStatusFilter,
        }),
        adminApi.getAuditLogs(),
      ]);

      setStats(statsRes.stats);
      setActiveWindowMinutes(statsRes.activeWindowMinutes || 5);
      setUsers(usersRes.users || []);
      setActiveUsers(activeRes.activeUsers || []);
      setLoginHistory(historyRes.history || []);
      setAuditLogs(auditRes.logs || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin analytics');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, planFilter, historyStatusFilter]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [statsRes, usersRes, activeRes, historyRes, auditRes] = await Promise.all([
          adminApi.getStats(),
          adminApi.getUsers({
            search,
            role: roleFilter,
            status: statusFilter,
            plan: planFilter,
          }),
          adminApi.getActiveUsers(),
          adminApi.getLoginHistory({
            search,
            status: historyStatusFilter,
          }),
          adminApi.getAuditLogs(),
        ]);
        if (!active) return;
        setStats(statsRes.stats);
        setActiveWindowMinutes(statsRes.activeWindowMinutes || 5);
        setUsers(usersRes.users || []);
        setActiveUsers(activeRes.activeUsers || []);
        setLoginHistory(historyRes.history || []);
        setAuditLogs(auditRes.logs || []);
        setError('');
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load admin analytics');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [search, roleFilter, statusFilter, planFilter, historyStatusFilter]);

  const openUserDetails = async (userId) => {
    setDetailsLoading(true);
    setSelectedUserDetails({ loading: true });
    try {
      const res = await adminApi.getUserDetails(userId);
      setSelectedUserDetails(res);
    } catch (err) {
      setSelectedUserDetails({ error: err.message });
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: '700', margin: 0 }}>
            Live MongoDB User & Session Analytics
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Real-time database telemetry (active window: last {activeWindowMinutes} minutes)
          </span>
        </div>
        <button onClick={fetchAdminData} className="btn btn-secondary" disabled={loading}>
          <RefreshCw size={15} />
          <span>{loading ? 'Refreshing...' : 'Refresh Data'}</span>
        </button>
      </div>

      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(248, 113, 113, 0.1)',
            border: '1px solid rgba(248, 113, 113, 0.25)',
            padding: '12px 16px',
            borderRadius: '10px',
            color: 'var(--danger)',
            fontSize: '0.85rem',
            marginBottom: '20px',
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Metrics Grid */}
      <div className="grid-cols-4">
        <div className="glass-card" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Total Registered Users</span>
            <Users size={18} style={{ color: 'var(--accent-primary)' }} />
          </div>
          <div className="metric-value">{stats ? stats.totalRegisteredUsers : '—'}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Stored MongoDB user accounts
          </span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--info)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Currently Logged In</span>
            <UserCheck size={18} style={{ color: 'var(--info)' }} />
          </div>
          <div className="metric-value" style={{ color: 'var(--info)' }}>
            {stats ? stats.totalCurrentlyLoggedIn : '—'}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {stats ? `${stats.totalActiveSessions} active session(s)` : 'Live session count'}
          </span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--success)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Currently Active Users</span>
            <Activity size={18} style={{ color: 'var(--success)' }} />
          </div>
          <div className="metric-value" style={{ color: 'var(--success)' }}>
            {stats ? stats.currentlyActiveUsers : '—'}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Heartbeat within {activeWindowMinutes} min
          </span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Users Logged Out</span>
            <LogOut size={18} style={{ color: 'var(--warning)' }} />
          </div>
          <div className="metric-value" style={{ color: 'var(--warning)' }}>
            {stats ? stats.totalUsersLoggedOut : '—'}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {stats ? `${stats.totalProjectRecords} total DB records` : 'Platform records'}
          </span>
        </div>
      </div>

      {/* Sub-tabs & Search/Filter Toolbar */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '18px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSubTab('users')}
              className={`btn ${subTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
            >
              <Users size={14} />
              <span>All Users ({users.length})</span>
            </button>
            <button
              onClick={() => setSubTab('active')}
              className={`btn ${subTab === 'active' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
            >
              <Activity size={14} />
              <span>Active Sessions ({activeUsers.length})</span>
            </button>
            <button
              onClick={() => setSubTab('history')}
              className={`btn ${subTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
            >
              <Clock size={14} />
              <span>Login History ({loginHistory.length})</span>
            </button>
            <button
              onClick={() => setSubTab('activity')}
              className={`btn ${subTab === 'activity' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
            >
              <Database size={14} />
              <span>Activity History ({auditLogs.length})</span>
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '34px', width: '210px', paddingTop: '8px', paddingBottom: '8px', fontSize: '0.82rem' }}
                placeholder="Search name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {subTab === 'users' && (
              <>
                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '8px 12px', fontSize: '0.82rem' }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Currently Active</option>
                  <option value="logged_in">Logged In</option>
                  <option value="logged_out">Logged Out</option>
                </select>
                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '8px 12px', fontSize: '0.82rem' }}
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="all">All Roles</option>
                  <option value="Standard">Standard</option>
                  <option value="Admin">Admin</option>
                </select>
                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '8px 12px', fontSize: '0.82rem' }}
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value)}
                >
                  <option value="all">All Plans</option>
                  <option value="Free">Free</option>
                  <option value="Go">Go</option>
                  <option value="Pro">Pro</option>
                </select>
              </>
            )}

            {subTab === 'history' && (
              <select
                className="form-select"
                style={{ width: 'auto', padding: '8px 12px', fontSize: '0.82rem' }}
                value={historyStatusFilter}
                onChange={(e) => setHistoryStatusFilter(e.target.value)}
              >
                <option value="all">All Sessions</option>
                <option value="active">Active Only</option>
                <option value="logged_out">Logged Out Only</option>
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Sub-tab Content */}
      {subTab === 'users' && (
        <div className="glass-card">
          <div className="glass-card-header">
            <h3 className="glass-card-title">
              <Database size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Registered Users Directory</span>
            </h3>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role / Plan</th>
                  <th>Status</th>
                  <th>Registered</th>
                  <th>Last Login</th>
                  <th>Last Logout</th>
                  <th>Logins / Duration</th>
                  <th>Last Active</th>
                  <th>Records</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                      No matching users found in MongoDB.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ fontWeight: '600' }}>{u.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'Admin' ? 'badge-warning' : 'badge-info'}`} style={{ marginRight: '6px' }}>
                          {u.role}
                        </span>
                        <span className="badge badge-success">{u.plan}</span>
                      </td>
                      <td>
                        {u.isCurrentlyActive ? (
                          <span className="badge badge-success">Active Now</span>
                        ) : u.isCurrentlyLoggedIn ? (
                          <span className="badge badge-info">Logged In</span>
                        ) : (
                          <span className="badge badge-danger">Logged Out</span>
                        )}
                      </td>
                      <td style={{ fontSize: '0.76rem' }}>{formatDateTime(u.registrationDate)}</td>
                      <td style={{ fontSize: '0.76rem' }}>{formatDateTime(u.lastLoginAt)}</td>
                      <td style={{ fontSize: '0.76rem' }}>{formatDateTime(u.lastLogoutAt)}</td>
                      <td style={{ fontSize: '0.76rem' }}>
                        <strong>{u.totalLogins}</strong>
                        <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                          {formatDuration(u.latestSessionDurationSeconds)} last
                        </span>
                      </td>
                      <td style={{ fontSize: '0.76rem' }}>{formatDateTime(u.lastActiveAt)}</td>
                      <td>
                        <strong>{u.recordCounts?.totalRecordsSubmitted || 0}</strong>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>
                          {u.recordCounts?.assets || 0}A · {u.recordCounts?.transactions || 0}T
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => openUserDetails(u.id)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                        >
                          <Eye size={13} />
                          <span>Details</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'active' && (
        <div className="glass-card">
          <div className="glass-card-header">
            <h3 className="glass-card-title">
              <Activity size={18} style={{ color: 'var(--success)' }} />
              <span>Currently Logged-In & Active Sessions</span>
            </h3>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Portal</th>
                  <th>Login Time</th>
                  <th>Session Duration</th>
                  <th>Last Active Heartbeat</th>
                  <th>Heartbeat State</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                      No active user sessions at the moment.
                    </td>
                  </tr>
                ) : (
                  activeUsers.map((s) => (
                    <tr key={s.sessionId}>
                      <td>
                        <div style={{ fontWeight: '600' }}>{s.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.email}</div>
                      </td>
                      <td>
                        <span className="badge badge-info">{(s.authType || 'user_login').replace('_', ' ')}</span>
                      </td>
                      <td style={{ fontSize: '0.78rem' }}>{formatDateTime(s.loginAt)}</td>
                      <td style={{ fontSize: '0.78rem', fontWeight: '600' }}>{formatDuration(s.durationSeconds)}</td>
                      <td style={{ fontSize: '0.78rem' }}>{formatDateTime(s.lastActiveAt)}</td>
                      <td>
                        <span className={`badge ${s.isHeartbeatFresh ? 'badge-success' : 'badge-warning'}`}>
                          {s.isHeartbeatFresh ? 'Active' : 'Idle'}
                        </span>
                      </td>
                      <td>
                        {s.userId && (
                          <button
                            onClick={() => openUserDetails(s.userId)}
                            className="btn btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                          >
                            <Eye size={13} />
                            <span>Inspect</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'history' && (
        <div className="glass-card">
          <div className="glass-card-header">
            <h3 className="glass-card-title">
              <Clock size={18} style={{ color: 'var(--accent-secondary)' }} />
              <span>User-Wise Login & Logout History</span>
            </h3>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Portal</th>
                  <th>Status</th>
                  <th>Login Date & Time</th>
                  <th>Last Active</th>
                  <th>Logout Date & Time</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {loginHistory.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                      No login history records match your filters.
                    </td>
                  </tr>
                ) : (
                  loginHistory.map((h) => (
                    <tr key={h.id}>
                      <td>
                        <div style={{ fontWeight: '600' }}>{h.userName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{h.email}</div>
                      </td>
                      <td>
                        <span className="badge badge-info">{(h.authType || 'user_login').replace('_', ' ')}</span>
                      </td>
                      <td>
                        <span className={`badge ${h.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                          {h.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.78rem' }}>{formatDateTime(h.loginAt)}</td>
                      <td style={{ fontSize: '0.78rem' }}>{formatDateTime(h.lastActiveAt)}</td>
                      <td style={{ fontSize: '0.78rem' }}>{h.logoutAt ? formatDateTime(h.logoutAt) : '—'}</td>
                      <td style={{ fontSize: '0.78rem', fontWeight: '600' }}>{formatDuration(h.durationSeconds)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'activity' && (
        <div className="glass-card">
          <div className="glass-card-header">
            <h3 className="glass-card-title">
              <Database size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>User Activity History (MongoDB Audit Logs)</span>
            </h3>
          </div>
          <div className="audit-logs-list">
            {auditLogs.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>No activity logs recorded yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="audit-log-item">
                  <span className="audit-log-user">{log.user} ({log.userEmail || 'system'})</span>
                  <span className="audit-log-action">{log.action}</span>
                  <span className="audit-log-time">{log.timestamp}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUserDetails && (
        <div className="modal-overlay" onClick={() => setSelectedUserDetails(null)}>
          <div
            className="modal-content"
            style={{ maxWidth: '780px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title">User Database Details</h3>
              <button className="modal-close-btn" onClick={() => setSelectedUserDetails(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              {detailsLoading || selectedUserDetails.loading ? (
                <p style={{ color: 'var(--text-secondary)' }}>Loading full MongoDB records...</p>
              ) : selectedUserDetails.error ? (
                <p style={{ color: 'var(--danger)' }}>{selectedUserDetails.error}</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{selectedUserDetails.user.name}</h4>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Mail size={13} /> {selectedUserDetails.user.email}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span className={`badge ${selectedUserDetails.user.role === 'Admin' ? 'badge-warning' : 'badge-info'}`}>
                          <Shield size={11} style={{ marginRight: '4px' }} />
                          {selectedUserDetails.user.role}
                        </span>
                        <span className={`badge ${selectedUserDetails.user.isCurrentlyLoggedIn ? 'badge-success' : 'badge-danger'}`}>
                          {selectedUserDetails.user.isCurrentlyLoggedIn ? 'Logged In' : 'Logged Out'}
                        </span>
                      </div>
                    </div>

                    <div className="grid-cols-3" style={{ marginBottom: 0, gap: '10px', fontSize: '0.78rem' }}>
                      <div><strong>User ID:</strong> {selectedUserDetails.user.id}</div>
                      <div><strong>Plan:</strong> {selectedUserDetails.user.plan}</div>
                      <div><strong>Currency:</strong> {selectedUserDetails.user.currency}</div>
                      <div><strong>Registered:</strong> {formatDateTime(selectedUserDetails.user.registrationDate)}</div>
                      <div><strong>Last Login:</strong> {formatDateTime(selectedUserDetails.user.lastLoginAt)}</div>
                      <div><strong>Last Logout:</strong> {formatDateTime(selectedUserDetails.user.lastLogoutAt)}</div>
                      <div><strong>Last Active:</strong> {formatDateTime(selectedUserDetails.user.lastActiveAt)}</div>
                      <div><strong>Login Count:</strong> {selectedUserDetails.user.totalLogins}</div>
                      <div><strong>Total Session Time:</strong> {formatDuration(selectedUserDetails.user.totalSessionDurationSeconds)}</div>
                    </div>
                  </div>

                  <div>
                    <h4 style={{ marginBottom: '10px', fontSize: '0.95rem' }}>
                      Submitted Records Breakdown (Total: {selectedUserDetails.user.recordCounts.totalRecordsSubmitted})
                    </h4>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="badge badge-info">Assets: {selectedUserDetails.user.recordCounts.assets}</span>
                      <span className="badge badge-danger">Liabilities: {selectedUserDetails.user.recordCounts.liabilities}</span>
                      <span className="badge badge-success">Transactions: {selectedUserDetails.user.recordCounts.transactions}</span>
                      <span className="badge badge-warning">Investments: {selectedUserDetails.user.recordCounts.investments}</span>
                      <span className="badge badge-info">Goals: {selectedUserDetails.user.recordCounts.goals}</span>
                      <span className="badge badge-warning">Reminders: {selectedUserDetails.user.recordCounts.reminders}</span>
                      <span className="badge badge-success">Budgets: {selectedUserDetails.user.recordCounts.budgets}</span>
                    </div>
                  </div>

                  <div>
                    <h4 style={{ marginBottom: '10px', fontSize: '0.95rem' }}>Stored Assets, Liabilities & Transactions</h4>
                    <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {selectedUserDetails.projectData.assets.map((a) => (
                        <div key={a._id} style={{ padding: '8px 12px', backgroundColor: 'var(--bg-primary)', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
                          <span><strong>[Asset · {a.type}]</strong> {a.name}</span>
                          <span style={{ color: 'var(--success)', fontWeight: '600' }}>{a.currency} {a.value}</span>
                        </div>
                      ))}
                      {selectedUserDetails.projectData.liabilities.map((l) => (
                        <div key={l._id} style={{ padding: '8px 12px', backgroundColor: 'var(--bg-primary)', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
                          <span><strong>[Liability · {l.type}]</strong> {l.name}</span>
                          <span style={{ color: 'var(--danger)', fontWeight: '600' }}>{l.currency} {l.value}</span>
                        </div>
                      ))}
                      {selectedUserDetails.projectData.transactions.map((t) => (
                        <div key={t._id} style={{ padding: '8px 12px', backgroundColor: 'var(--bg-primary)', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
                          <span><strong>[{t.type.toUpperCase()} · {t.category}]</strong> {t.title} ({t.date})</span>
                          <span style={{ fontWeight: '600' }}>{t.currency} {t.amount}</span>
                        </div>
                      ))}
                      {selectedUserDetails.user.recordCounts.totalRecordsSubmitted === 0 && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No project records submitted by this user yet.</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 style={{ marginBottom: '10px', fontSize: '0.95rem' }}>Login Session History ({selectedUserDetails.loginHistory.length})</h4>
                    <div style={{ maxHeight: '160px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {selectedUserDetails.loginHistory.map((s) => (
                        <div key={s._id} style={{ padding: '8px 12px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', fontSize: '0.78rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                          <span>
                            <strong>{(s.authType || 'user_login').replace('_', ' ')}</strong> · Login: {formatDateTime(s.loginAt)}
                            {s.logoutAt ? ` · Logout: ${formatDateTime(s.logoutAt)}` : ''} · Duration: {formatDuration(s.durationSeconds)}
                          </span>
                          <span className={`badge ${s.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                            {s.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 style={{ marginBottom: '10px', fontSize: '0.95rem' }}>User Activity History ({selectedUserDetails.auditLogs.length})</h4>
                    <div style={{ maxHeight: '150px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {selectedUserDetails.auditLogs.map((log) => (
                        <div key={log._id} style={{ padding: '8px 12px', backgroundColor: 'var(--bg-primary)', borderRadius: '8px', fontSize: '0.76rem', display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span>{log.action}</span>
                          <span style={{ color: 'var(--text-muted)' }}>{formatDateTime(log.createdAt)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
