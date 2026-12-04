import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { formatCurrency } from '../utils/currency';
import {
  Calendar,
  CheckCircle,
  Clock,
  Plus,
  Trash2,
  BellRing,
} from 'lucide-react';

const Reminders = () => {
  const {
    reminders,
    addReminder,
    toggleReminderPaid,
    deleteReminder,
  } = useTracker();

  const [newReminderOpen, setNewReminderOpen] = useState(false);
  const [reminderForm, setReminderForm] = useState({
    title: '',
    amount: '',
    dueDate: '',
    frequency: 'Monthly',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await addReminder({
      title: reminderForm.title,
      amount: +reminderForm.amount,
      dueDate: reminderForm.dueDate,
      frequency: reminderForm.frequency,
    });
    if (res?.success) {
      setNewReminderOpen(false);
      setReminderForm({ title: '', amount: '', dueDate: '', frequency: 'Monthly' });
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: '700', fontSize: '1.25rem', color: 'var(--text-primary)', margin: 0 }}>
          Upcoming Bill Dues & Subscriptions
        </h2>
        <button onClick={() => setNewReminderOpen(true)} className="btn btn-primary">
          <Plus size={16} />
          <span>Add Reminder</span>
        </button>
      </div>

      <div className="grid-main">
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="glass-card-title">
              <BellRing size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Bill checklist calendar</span>
            </h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Paying bills auto-deducts from your primary bank asset.
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {reminders.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>No bill reminders active</p>
            ) : (
              reminders.map((rem) => {
                const isPaid = rem.paid;

                return (
                  <div
                    key={rem.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--bg-tertiary)',
                      border: `1px solid ${isPaid ? 'rgba(16, 185, 129, 0.2)' : 'var(--border-color)'}`,
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          backgroundColor: isPaid ? 'rgba(16, 185, 129, 0.08)' : 'rgba(251, 191, 36, 0.08)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: isPaid ? 'var(--success)' : 'var(--warning)',
                        }}
                      >
                        {isPaid ? <CheckCircle size={16} /> : <Clock size={16} />}
                      </div>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem', color: isPaid ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                          {rem.title}
                        </strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '4px', alignItems: 'center', marginTop: '2px' }}>
                          <Calendar size={10} />
                          <span>Due: {rem.dueDate} ({rem.frequency})</span>
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <strong style={{ fontSize: '1rem', color: isPaid ? 'var(--text-muted)' : 'var(--danger)' }}>
                        {formatCurrency(rem.amount, 'USD')}
                      </strong>
                      <button
                        onClick={() => toggleReminderPaid(rem.id)}
                        className={`btn ${isPaid ? 'btn-secondary' : 'btn-success'}`}
                        style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                      >
                        {isPaid ? 'Paid' : 'Mark Paid'}
                      </button>
                      <button
                        onClick={() => deleteReminder(rem.id)}
                        className="btn-icon-only"
                        title="Delete Reminder"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="glass-card-title">
              <Calendar size={18} style={{ color: 'var(--gold)' }} />
              <span>Summary</span>
            </h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total Reminders</span>
              <strong>{reminders.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Pending Bills</span>
              <strong style={{ color: 'var(--warning)' }}>{reminders.filter((r) => !r.paid).length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Paid Bills</span>
              <strong style={{ color: 'var(--success)' }}>{reminders.filter((r) => r.paid).length}</strong>
            </div>
          </div>
        </div>
      </div>

      {newReminderOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Add Bill Reminder</h3>
              <button onClick={() => setNewReminderOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Bill Title</label>
                  <input
                    type="text"
                    className="form-input"
                    value={reminderForm.title}
                    onChange={(e) => setReminderForm({ ...reminderForm, title: e.target.value })}
                    placeholder="e.g. Internet Bill"
                    required
                  />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Amount ($)</label>
                    <input
                      type="number"
                      step="any"
                      className="form-input"
                      value={reminderForm.amount}
                      onChange={(e) => setReminderForm({ ...reminderForm, amount: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Frequency</label>
                    <select
                      className="form-select"
                      value={reminderForm.frequency}
                      onChange={(e) => setReminderForm({ ...reminderForm, frequency: e.target.value })}
                    >
                      <option value="Weekly">Weekly</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Annual">Annual</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={reminderForm.dueDate}
                    onChange={(e) => setReminderForm({ ...reminderForm, dueDate: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setNewReminderOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Reminder</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reminders;
