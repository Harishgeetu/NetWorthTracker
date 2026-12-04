import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { 
  Database, 
  UploadCloud, 
  Activity, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';

const SecuritySettings = () => {
  const { 
    user, 
    auditLogs, 
    triggerCloudBackup, restoreBackup
  } = useTracker();

  // Restoration files state
  const [restoreSuccess, setRestoreSuccess] = useState(false);
  const [restoreError, setRestoreError] = useState('');

  const handleFileUpload = (e) => {
    setRestoreError('');
    setRestoreSuccess(false);
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const res = restoreBackup(text);
      if (res.success) {
        setRestoreSuccess(true);
      } else {
        setRestoreError(res.error);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="animate-fade-in">
      {/* Database Encryption & Cloud backup */}
      <div className="glass-card" style={{ marginBottom: '32px' }}>
        <div className="glass-card-header">
          <h2 className="glass-card-title">
            <Database size={18} style={{ color: 'var(--gold)' }} />
            <span>Secure Cloud Backups</span>
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            WealthFlow encrypts ledger balances. Download a secure backup database `.wtb` payload, or restore existing files directly.
          </p>

          <button onClick={triggerCloudBackup} className="btn btn-primary w-full" style={{ padding: '12px 18px' }}>
            <UploadCloud size={16} />
            <span>Download Encrypted Backup File</span>
          </button>

          {/* File Restore dropzone */}
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
            <label className="form-label" style={{ marginBottom: '8px' }}>Restore Database Backup</label>
            <div style={{
              border: '2px dashed var(--border-color)',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'center',
              backgroundColor: 'var(--bg-tertiary)',
              position: 'relative',
              cursor: 'pointer'
            }}>
              <UploadCloud size={24} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Click to select backup file `.wtb`
              </span>
              <input 
                type="file" 
                accept=".wtb"
                onChange={handleFileUpload}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  opacity: 0,
                  cursor: 'pointer'
                }}
              />
            </div>

            {restoreSuccess && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'rgba(16, 185, 129, 0.08)',
                padding: '10px',
                borderRadius: '6px',
                color: 'var(--success)',
                fontSize: '0.75rem',
                marginTop: '12px'
              }}>
                <CheckCircle2 size={14} />
                <span>Restore complete! Refreshing ledger...</span>
              </div>
            )}

            {restoreError && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'rgba(239, 68, 68, 0.08)',
                padding: '10px',
                borderRadius: '6px',
                color: 'var(--danger)',
                fontSize: '0.75rem',
                marginTop: '12px'
              }}>
                <AlertTriangle size={14} />
                <span>{restoreError}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Admin Audit Logs Section */}
      {user.role === 'Admin' && (
        <div className="glass-card" style={{ marginTop: '24px' }}>
          <div className="glass-card-header">
            <h2 className="glass-card-title">
              <Activity size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Administrative System Audit Logs</span>
            </h2>
            <span className="badge badge-success">Admin Clearance Granted</span>
          </div>
          
          <div className="audit-logs-list">
            {auditLogs.map((log) => (
              <div key={log.id} className="audit-log-item">
                <span className="audit-log-user">{log.user}</span>
                <span className="audit-log-action">{log.action}</span>
                <span className="audit-log-time">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SecuritySettings;
