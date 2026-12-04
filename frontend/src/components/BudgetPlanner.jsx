import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { formatCurrency, convertCurrency } from '../utils/currency';
import { 
  PieChart, 
  Settings, 
  AlertTriangle, 
  CheckCircle,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

const BudgetPlanner = () => {
  const { user, budgets, updateBudgets, transactions } = useTracker();
  const [editingCategory, setEditingCategory] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Calculate current month's expenses per category
  const getCategorySpent = (category) => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    return transactions
      .filter(t => t.type === 'expense' && t.category === category)
      .reduce((sum, t) => {
        const tDate = new Date(t.date);
        if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
          return sum + convertCurrency(t.amount, t.currency, user.currency);
        }
        return sum;
      }, 0);
  };

  const handleUpdateBudgetSubmit = (e) => {
    e.preventDefault();
    if (editingCategory && editValue) {
      updateBudgets(editingCategory, +editValue);
      setEditingCategory(null);
      setEditValue('');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="grid-main">
        {/* Main limits display cards */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="glass-card-title">
              <PieChart size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Category Budget Limits & Safety Indicators</span>
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {Object.keys(budgets).map((cat) => {
              const limit = budgets[cat];
              const spent = getCategorySpent(cat);
              const percent = limit > 0 ? (spent / limit) * 100 : 0;
              const isBreached = spent >= limit;
              const isWarning = spent >= limit * 0.8 && spent < limit;

              return (
                <div key={cat} style={{
                  padding: '16px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  transition: 'border-color var(--transition-fast)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '0.95rem' }}>{cat}</strong>
                      {isBreached ? (
                        <span className="badge badge-danger" style={{ display: 'flex', gap: '4px', fontSize: '0.65rem' }}>
                          <AlertCircle size={10} />
                          <span>Limit Breached</span>
                        </span>
                      ) : isWarning ? (
                        <span className="badge badge-warning" style={{ display: 'flex', gap: '4px', fontSize: '0.65rem' }}>
                          <AlertTriangle size={10} />
                          <span>Warning (80%+)</span>
                        </span>
                      ) : (
                        <span className="badge badge-success" style={{ display: 'flex', gap: '4px', fontSize: '0.65rem' }}>
                          <CheckCircle size={10} />
                          <span>Budget Safe</span>
                        </span>
                      )}
                    </div>
                    
                    <button 
                      onClick={() => {
                        setEditingCategory(cat);
                        setEditValue(limit);
                      }}
                      className="btn-icon-only" 
                      style={{ width: '28px', height: '28px' }}
                      title="Adjust limit"
                    >
                      <Settings size={12} />
                    </button>
                  </div>

                  {/* Calculations */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    <span>Monthly Spent: <strong>{formatCurrency(spent, user.currency)}</strong></span>
                    <span>Limit: <strong>{formatCurrency(limit, user.currency)}</strong></span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ width: '100%', height: '8px', borderRadius: '4px', backgroundColor: 'var(--bg-primary)', overflow: 'hidden' }}>
                    <div style={{
                      width: `${Math.min(100, percent)}%`,
                      height: '100%',
                      background: isBreached 
                        ? 'linear-gradient(90deg, #f87171, var(--danger))' 
                        : isWarning 
                        ? 'linear-gradient(90deg, #fbbf24, var(--warning))' 
                        : 'linear-gradient(90deg, var(--accent-secondary), var(--accent-primary))',
                      borderRadius: '4px',
                      transition: 'width 0.4s ease'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Adjust Limit Card */}
        <div className="glass-card" style={{ height: 'fit-content' }}>
          <div className="glass-card-header">
            <h2 className="glass-card-title">Adjust Category Allowance</h2>
          </div>
          {editingCategory ? (
            <form onSubmit={handleUpdateBudgetSubmit} className="animate-fade-in">
              <div className="form-group">
                <label className="form-label">Category Selected</label>
                <input type="text" className="form-input" value={editingCategory} disabled />
              </div>

              <div className="form-group">
                <label className="form-label">Monthly Allowance Limit ({user.currency})</label>
                <input
                  type="number"
                  className="form-input"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  placeholder="e.g. 800"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
                <button type="button" onClick={() => setEditingCategory(null)} className="btn btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn btn-primary flex-1">Apply Allowance</button>
              </div>
            </form>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px 16px', color: 'var(--text-muted)' }}>
              <Settings size={36} style={{ margin: '0 auto 12px', opacity: '0.4' }} />
              <p style={{ fontSize: '0.8rem' }}>
                Select a category on the left to adjust monthly limit parameters. Banners turn pulsing red if limits are exceeded.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BudgetPlanner;
