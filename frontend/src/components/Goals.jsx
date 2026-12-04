import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { formatCurrency } from '../utils/currency';
import { 
  Target, 
  Plus, 
  Trash2, 
  Coins, 
  Calendar,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  CheckCircle
} from 'lucide-react';

const Goals = () => {
  const { 
    user, 
    goals, addGoal, deleteGoal, contributeToGoal,
    assets 
  } = useTracker();

  // Dialog modals
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [fundingOpen, setFundingOpen] = useState(false);
  
  // Funding modal selections
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [fundingAssetId, setFundingAssetId] = useState('');
  const [fundingAmount, setFundingAmount] = useState('');
  const [fundingError, setFundingError] = useState('');

  // Add goal form
  const [goalForm, setGoalForm] = useState({
    name: '',
    target: '',
    deadline: '',
    linkedAsset: '',
    category: 'Savings'
  });

  const categories = ['Savings', 'Investment', 'Debt Payoff', 'Travel', 'Retirement', 'Other'];

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    addGoal({
      ...goalForm,
      target: +goalForm.target
    });
    setGoalModalOpen(false);
    setGoalForm({ name: '', target: '', deadline: '', linkedAsset: '', category: 'Savings' });
  };

  const handleFundingSubmit = (e) => {
    e.preventDefault();
    setFundingError('');
    
    if (!fundingAssetId) {
      setFundingError('Please select a funding source account');
      return;
    }
    if (!fundingAmount || +fundingAmount <= 0) {
      setFundingError('Please enter a valid positive savings amount');
      return;
    }

    const res = contributeToGoal(selectedGoal.id, +fundingAmount, fundingAssetId);
    if (res.success) {
      setFundingOpen(false);
      setSelectedGoal(null);
      setFundingAssetId('');
      setFundingAmount('');
    } else {
      setFundingError(res.error);
    }
  };

  // Helper to draw circular gauges
  const renderRadialGauge = (current, target, size = 70) => {
    const percent = Math.min(100, Math.max(0, (current / target) * 100));
    const radius = 30;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (percent / 100) * circ;

    return (
      <div className="progress-ring-container" style={{ width: `${size}px`, height: `${size}px` }}>
        <svg viewBox="0 0 70 70" width="100%" height="100%">
          {/* Track circle */}
          <circle cx="35" cy="35" r={radius} fill="none" stroke="var(--bg-tertiary)" strokeWidth="5" />
          {/* Progress circle */}
          <circle
            cx="35"
            cy="35"
            r={radius}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="5"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="progress-ring-circle"
            style={{ strokeLinecap: 'round', transition: 'stroke-dashoffset 0.4s ease' }}
          />
        </svg>
        <span style={{ position: 'absolute', fontSize: '0.75rem', fontWeight: '700' }}>
          {percent.toFixed(0)}%
        </span>
      </div>
    );
  };

  const openFundingWidget = (g) => {
    setSelectedGoal(g);
    // Auto-select first bank asset if available
    const bankAsset = assets.find(a => a.type === 'Bank');
    if (bankAsset) {
      setFundingAssetId(bankAsset.id);
    }
    setFundingOpen(true);
  };

  return (
    <div className="animate-fade-in">
      {/* Top action header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: '700', fontSize: '1.25rem', color: 'var(--text-primary)', margin: 0 }}>
          Active Wealth Targets
        </h2>
        <button onClick={() => setGoalModalOpen(true)} className="btn btn-primary">
          <Plus size={16} />
          <span>New Wealth Goal</span>
        </button>
      </div>

      {/* Goals Grid list */}
      <div className="grid-cols-3">
        {goals.map((g) => {
          const isDone = g.current >= g.target;
          const remaining = Math.max(0, g.target - g.current);
          const percent = g.target > 0 ? (g.current / g.target) * 100 : 0;
          
          return (
            <div key={g.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(var(--accent-primary-rgb), 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-primary)'
                  }}>
                    <Target size={18} />
                  </div>
                  {renderRadialGauge(g.current, g.target)}
                </div>

                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: '700', margin: '0 0 6px' }}>
                  {g.name}
                </h3>
                <span className="badge badge-info" style={{ marginBottom: '16px' }}>
                  {g.category}
                </span>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  <span>Funded Progress:</span>
                  <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                    {formatCurrency(g.current, user.currency)} / {formatCurrency(g.target, user.currency)}
                  </span>
                </div>

                <div style={{ width: '100%', height: '6px', borderRadius: '3px', backgroundColor: 'var(--bg-tertiary)', overflow: 'hidden', marginBottom: '20px' }}>
                  <div style={{
                    width: `${Math.min(100, percent)}%`,
                    height: '100%',
                    backgroundColor: 'var(--accent-primary)',
                    borderRadius: '3px',
                    transition: 'width 0.4s ease'
                  }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)', alignItems: 'center', marginBottom: '16px' }}>
                  <Calendar size={12} />
                  <span>Target Date: {g.deadline}</span>
                  {remaining > 0 && (
                    <span style={{ marginLeft: 'auto', color: 'var(--accent-secondary)', fontWeight: '600' }}>
                      {formatCurrency(remaining, user.currency)} to go
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={() => openFundingWidget(g)}
                    className={`btn w-full ${isDone ? 'btn-success' : 'btn-primary'}`} 
                    style={{ fontSize: '0.75rem', padding: '8px 12px' }}
                    disabled={isDone}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle size={14} />
                        <span>Target Completed!</span>
                      </>
                    ) : (
                      <>
                        <Coins size={14} />
                        <span>Fund This Goal</span>
                      </>
                    )}
                  </button>
                  <button 
                    onClick={() => deleteGoal(g.id)}
                    className="btn-icon-only btn-danger" 
                    style={{ width: '34px', height: '34px', flexShrink: 0 }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Goal Modal Dialog */}
      {goalModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Define New Financial Target</h3>
              <button onClick={() => setGoalModalOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            <form onSubmit={handleGoalSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Goal Label / Objective</label>
                  <input
                    type="text"
                    className="form-input"
                    value={goalForm.name}
                    onChange={(e) => setGoalForm({ ...goalForm, name: e.target.value })}
                    placeholder="e.g. Save Emergency Runway, Downpayment"
                    required
                  />
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Goal Classification</label>
                    <select
                      className="form-input"
                      value={goalForm.category}
                      onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value })}
                    >
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Target Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={goalForm.deadline}
                      onChange={(e) => setGoalForm({ ...goalForm, deadline: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Goal Funding Target ({user.currency})</label>
                  <input
                    type="number"
                    className="form-input"
                    value={goalForm.target}
                    onChange={(e) => setGoalForm({ ...goalForm, target: e.target.value })}
                    placeholder="e.g. 15000"
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Link Asset Account (For Tracking Sync)</label>
                  <select
                    className="form-input"
                    value={goalForm.linkedAsset}
                    onChange={(e) => setGoalForm({ ...goalForm, linkedAsset: e.target.value })}
                  >
                    <option value="">No linked account (Manual tracking)</option>
                    {assets.map(a => <option key={a.id} value={a.id}>{a.name} ({a.type})</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setGoalModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Create Goal Target</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Goal Savings Allocation contribution slider */}
      {fundingOpen && selectedGoal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Fund "{selectedGoal.name}"</h3>
              <button onClick={() => setFundingOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            <form onSubmit={handleFundingSubmit}>
              <div className="modal-body">
                {fundingError && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: 'rgba(248, 113, 113, 0.1)',
                    border: '1px solid rgba(248, 113, 113, 0.2)',
                    padding: '12px',
                    borderRadius: '8px',
                    color: 'var(--danger)',
                    fontSize: '0.8rem',
                    marginBottom: '20px'
                  }}>
                    <AlertTriangle size={16} />
                    <span>{fundingError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Deduct Funding Source Account</label>
                  <select
                    className="form-input"
                    value={fundingAssetId}
                    onChange={(e) => setFundingAssetId(e.target.value)}
                    required
                  >
                    <option value="">Select funding source</option>
                    {assets.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.name} - Available: {formatCurrency(a.value, a.currency)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label className="form-label" style={{ margin: 0 }}>Allocation Amount ({user.currency})</label>
                    <strong style={{ color: 'var(--accent-primary)', fontSize: '1.1rem' }}>
                      {fundingAmount ? formatCurrency(+fundingAmount, user.currency) : '$0'}
                    </strong>
                  </div>
                  
                  {/* Slider integration */}
                  <input
                    type="range"
                    min="1"
                    max={Math.min(5000, assets.find(a => a.id === fundingAssetId)?.value || 1000)}
                    step="50"
                    value={fundingAmount}
                    onChange={(e) => setFundingAmount(e.target.value)}
                    style={{
                      width: '100%',
                      accentColor: 'var(--accent-primary)',
                      marginBottom: '16px',
                      cursor: 'pointer'
                    }}
                  />

                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    value={fundingAmount}
                    onChange={(e) => setFundingAmount(e.target.value)}
                    placeholder="Enter custom deposit value"
                    required
                  />
                </div>

                <div style={{
                  padding: '14px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-tertiary)',
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <TrendingUp size={16} style={{ color: 'var(--success)' }} />
                  <span>
                    Deposit will advance goal progress to{' '}
                    <strong>
                      {(((selectedGoal.current + (+fundingAmount || 0)) / selectedGoal.target) * 100).toFixed(0)}%
                    </strong>
                  </span>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setFundingOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">
                  <span>Allocate Funds</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
