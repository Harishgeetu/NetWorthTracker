import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { convertCurrency, formatCurrency } from '../utils/currency';
import { scanReceiptMock } from '../utils/receiptScanner';
import { 
  Plus, 
  Trash2, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Camera, 
  Check, 
  Sparkles,
  PieChart,
  ShoppingBag,
  Filter,
  DollarSign
} from 'lucide-react';

const Transactions = () => {
  const { 
    user, 
    transactions, addTransaction, deleteTransaction, 
    budgets, updateBudgets 
  } = useTracker();

  // Navigation / Filter states
  const [filterType, setFilterType] = useState('all'); // all, income, expense
  const [filterCategory, setFilterCategory] = useState('all');

  // Modal states
  const [txModalOpen, setTxModalOpen] = useState(false);
  
  // OCR states
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);

  // Form states
  const [formVal, setFormVal] = useState({
    title: '',
    type: 'expense',
    category: 'Food',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    currency: 'USD',
    description: ''
  });

  const categories = [
    'Food', 'Bills', 'Shopping', 'Travel', 'Entertainment', 'Rent/Mortgage', 
    'Salary', 'Freelance', 'Dividend', 'Crypto', 'Other'
  ];

  const handleTxSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formVal,
      amount: +formVal.amount
    };
    addTransaction(payload);
    setTxModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormVal({
      title: '',
      type: 'expense',
      category: 'Food',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      currency: 'USD',
      description: ''
    });
    setScanComplete(false);
  };

  // OCR Receipt Scan trigger
  const handleReceiptScan = async () => {
    setIsScanning(true);
    setScanComplete(false);
    
    try {
      const result = await scanReceiptMock();
      if (result.success) {
        const data = result.extractedData;
        setFormVal({
          title: data.title,
          type: 'expense',
          category: data.category,
          amount: data.amount,
          date: data.date,
          currency: 'USD',
          description: data.description
        });
        setScanComplete(true);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsScanning(false);
    }
  };

  // Calculate current month's expenses per category to compare to budgets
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

  const filteredTxs = transactions.filter(t => {
    const matchesType = filterType === 'all' || t.type === filterType;
    const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
    return matchesType && matchesCategory;
  });

  return (
    <div className="animate-fade-in">
      {/* Top action grid */}
      <div className="grid-main" style={{ marginBottom: '32px' }}>
        {/* Category Budgets Overview */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="glass-card-title">
              <PieChart size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Monthly Budget Allocations</span>
            </h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {Object.keys(budgets).map(cat => {
              const limit = budgets[cat];
              const spent = getCategorySpent(cat);
              const percent = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
              const isBreached = spent >= limit;
              const isWarning = spent >= limit * 0.8 && spent < limit;

              return (
                <div key={cat} style={{ fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontWeight: '500' }}>
                    <span>{cat}</span>
                    <span style={{ color: isBreached ? 'var(--danger)' : isWarning ? 'var(--warning)' : 'var(--text-secondary)' }}>
                      {formatCurrency(spent, user.currency)} / {formatCurrency(limit, user.currency)} ({percent.toFixed(0)}%)
                    </span>
                  </div>
                  {/* Progress Bar container */}
                  <div style={{ width: '100%', height: '8px', borderRadius: '4px', backgroundColor: 'var(--bg-tertiary)', overflow: 'hidden' }}>
                    <div style={{
                      width: `${percent}%`,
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

        {/* OCR Receipt Upload Scanner Card */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '220px', border: '1px dashed var(--accent-primary)', backgroundColor: 'rgba(var(--accent-primary-rgb), 0.02)' }}>
          <div style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{
              width: '55px',
              height: '55px',
              borderRadius: '50%',
              backgroundColor: 'rgba(var(--accent-primary-rgb), 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              color: 'var(--accent-primary)'
            }}>
              <Camera size={26} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: '700', fontSize: '1rem', color: 'var(--text-primary)', margin: '0 0 6px' }}>
              Instant OCR Receipt Scanner
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', maxWidth: '280px', margin: '0 auto 20px' }}>
              Upload an expense bill receipt image to parse and fill amount details automatically.
            </p>
            <button 
              onClick={() => { resetForm(); setTxModalOpen(true); handleReceiptScan(); }}
              className="btn btn-primary"
              style={{ padding: '8px 16px', fontSize: '0.8rem' }}
            >
              <Sparkles size={14} />
              <span>Simulate OCR Scan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="glass-card">
        <div className="glass-card-header" style={{ flexWrap: 'wrap', gap: '16px' }}>
          <h2 className="glass-card-title">Transaction Ledger History</h2>
          
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {/* Filter buttons */}
            <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '2px', backgroundColor: 'var(--bg-tertiary)' }}>
              {['all', 'income', 'expense'].map(type => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  style={{
                    background: filterType === type ? 'var(--bg-secondary)' : 'none',
                    border: 'none',
                    color: filterType === type ? 'var(--text-primary)' : 'var(--text-secondary)',
                    padding: '4px 10px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    textTransform: 'capitalize'
                  }}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Category Dropdown Filter */}
            <select
              className="form-input"
              style={{ width: 'auto', padding: '6px 12px', fontSize: '0.75rem' }}
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <button onClick={() => { resetForm(); setTxModalOpen(true); }} className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>
              <Plus size={14} />
              <span>Record Transaction</span>
            </button>
          </div>
        </div>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Title / Source</th>
                <th>Category</th>
                <th>Payment Date</th>
                <th>Amount Flow</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No transactions found for matching filters</td>
                </tr>
              ) : (
                filteredTxs.map(t => {
                  const isIncome = t.type === 'income';
                  
                  return (
                    <tr key={t.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            backgroundColor: isIncome ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isIncome ? 'var(--success)' : 'var(--danger)',
                            flexShrink: 0
                          }}>
                            {isIncome ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
                          </div>
                          <div>
                            <div style={{ fontWeight: '600' }}>{t.title}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t.description}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${isIncome ? 'badge-success' : 'badge-info'}`}>{t.category}</span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t.date}</td>
                      <td style={{ fontWeight: '700', color: isIncome ? 'var(--success)' : 'var(--danger)' }}>
                        {isIncome ? '+' : '-'}{formatCurrency(convertCurrency(t.amount, t.currency, user.currency), user.currency)}
                        {t.currency !== user.currency && (
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '400', display: 'block' }}>
                            {t.amount} {t.currency}
                          </span>
                        )}
                      </td>
                      <td>
                        <button onClick={() => deleteTransaction(t.id)} className="btn-icon-only btn-danger" style={{ width: '28px', height: '28px', background: 'none' }}>
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Modal Dialog */}
      {txModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Record Financial Transaction</h3>
              <button onClick={() => setTxModalOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            
            {/* OCR Processing Banner */}
            {isScanning && (
              <div style={{
                position: 'relative',
                backgroundColor: 'var(--bg-tertiary)',
                height: '80px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                borderBottom: '1px solid var(--border-color)'
              }}>
                <div style={{
                  position: 'absolute',
                  left: 0,
                  width: '100%',
                  height: '4px',
                  backgroundColor: 'var(--accent-primary)',
                  boxShadow: '0 0 15px var(--accent-primary)',
                  animation: 'scanner 1.8s ease-in-out infinite'
                }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', zIndex: 10 }}>
                  <Sparkles size={16} style={{ color: 'var(--accent-primary)', animation: 'pulseGlow 1.2s infinite' }} />
                  <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>AI Scanner: Extracting receipt data...</span>
                </div>
              </div>
            )}

            {scanComplete && (
              <div style={{
                backgroundColor: 'rgba(16, 185, 129, 0.08)',
                borderBottom: '1px solid rgba(16, 185, 129, 0.2)',
                padding: '12px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '0.8rem',
                color: 'var(--success)'
              }}>
                <Check size={16} />
                <span>Star OCR Auto-Fill Successful! Fields parsed.</span>
              </div>
            )}

            <form onSubmit={handleTxSubmit}>
              <div className="modal-body">
                <div className="form-grid" style={{ marginBottom: '16px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Transaction Flow</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => setFormVal({ ...formVal, type: 'expense', category: 'Food' })}
                        style={{
                          flex: 1,
                          padding: '10px',
                          borderRadius: '8px',
                          border: `1px solid ${formVal.type === 'expense' ? 'var(--danger)' : 'var(--border-color)'}`,
                          backgroundColor: formVal.type === 'expense' ? 'rgba(239, 68, 68, 0.08)' : 'var(--bg-primary)',
                          color: formVal.type === 'expense' ? 'var(--danger)' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '0.8rem'
                        }}
                      >
                        Expense (-)
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormVal({ ...formVal, type: 'income', category: 'Salary' })}
                        style={{
                          flex: 1,
                          padding: '10px',
                          borderRadius: '8px',
                          border: `1px solid ${formVal.type === 'income' ? 'var(--success)' : 'var(--border-color)'}`,
                          backgroundColor: formVal.type === 'income' ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-primary)',
                          color: formVal.type === 'income' ? 'var(--success)' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '0.8rem'
                        }}
                      >
                        Income (+)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Title / Payee Source</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formVal.title}
                    onChange={(e) => setFormVal({ ...formVal, title: e.target.value })}
                    placeholder="Starbucks, Technical Salary..."
                    required
                  />
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Category Classification</label>
                    <select
                      className="form-input"
                      value={formVal.category}
                      onChange={(e) => setFormVal({ ...formVal, category: e.target.value })}
                    >
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Currency</label>
                    <select
                      className="form-input"
                      value={formVal.currency}
                      onChange={(e) => setFormVal({ ...formVal, currency: e.target.value })}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Amount</label>
                    <input
                      type="number"
                      step="any"
                      className="form-input"
                      value={formVal.amount}
                      onChange={(e) => setFormVal({ ...formVal, amount: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Transaction Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formVal.date}
                      onChange={(e) => setFormVal({ ...formVal, date: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Short Notes</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formVal.description}
                    onChange={(e) => setFormVal({ ...formVal, description: e.target.value })}
                    placeholder="Details about checking entry"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setTxModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isScanning}>
                  <span>Record Entry</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
