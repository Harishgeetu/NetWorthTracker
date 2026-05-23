import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { formatCurrency, convertCurrency } from '../utils/currency';
import { 
  FileText, 
  Download, 
  Printer, 
  Percent, 
  Coins, 
  Building,
  ArrowRight,
  TrendingUp,
  FileCheck
} from 'lucide-react';

const Reports = () => {
  const { user, assets, liabilities, transactions } = useTracker();
  
  // Tax calculation states
  const [deductions, setDeductions] = useState('14600'); // Standard single deduction 2026

  // 1. CSV Transaction Exporter
  const exportToCSV = () => {
    const headers = 'ID,Title,Category,Type,Amount,Currency,Date,Description\n';
    const rows = transactions.map(t => 
      `"${t.id}","${t.title.replace(/"/g, '""')}","${t.category}","${t.type}",${t.amount},"${t.currency}","${t.date}","${t.description.replace(/"/g, '""')}"`
    ).join('\n');
    
    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(headers + rows);
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', `wt_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 2. Tax Estimation Calculations
  const calculateTax = () => {
    // Total income in base currency
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, user.currency), 0);

    const deductionVal = +deductions || 0;
    const taxableIncome = Math.max(0, totalIncome - deductionVal);

    // Progressive Bracket Simulation (2026 Single Filer mock)
    // 10% on first $11,600
    // 12% from $11,600 to $47,150
    // 22% above $47,150
    let estimatedTax = 0;
    if (taxableIncome > 47150) {
      estimatedTax += 1160 + (35550 * 0.12) + ((taxableIncome - 47150) * 0.22);
    } else if (taxableIncome > 11600) {
      estimatedTax += 1160 + ((taxableIncome - 11600) * 0.12);
    } else {
      estimatedTax += taxableIncome * 0.10;
    }

    const effectiveRate = taxableIncome > 0 ? (estimatedTax / totalIncome) * 100 : 0;

    return {
      totalIncome,
      deductionVal,
      taxableIncome,
      estimatedTax,
      effectiveRate
    };
  };

  const tax = calculateTax();

  // Print PDF statement trigger
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="animate-fade-in">
      <div className="grid-main">
        {/* Statement Overview Card */}
        <div className="glass-card print-area">
          <div className="glass-card-header">
            <h2 className="glass-card-title">
              <FileText size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>Wealth Summary Statement</span>
            </h2>
            <div className="no-print" style={{ display: 'flex', gap: '8px' }}>
              <button onClick={exportToCSV} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                <Download size={12} />
                <span>Export CSV</span>
              </button>
              <button onClick={handlePrint} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                <Printer size={12} />
                <span>Print Statement</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '1rem' }}>WealthFlow Ledger</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Generated: {new Date().toLocaleDateString()}</span>
              </div>
              <span className="badge badge-success" style={{ height: 'fit-content' }}>
                Active Profile: {user.name}
              </span>
            </div>

            {/* Asset and Liability balances */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div>
                <h4 style={{ display: 'flex', gap: '6px', fontSize: '0.85rem', margin: '0 0 10px', color: 'var(--success)' }}>
                  <Coins size={14} />
                  <span>Asset Resources</span>
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
                  {assets.map(a => (
                    <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{a.name}</span>
                      <span style={{ fontWeight: '600' }}>{formatCurrency(a.value, a.currency)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 style={{ display: 'flex', gap: '6px', fontSize: '0.85rem', margin: '0 0 10px', color: 'var(--danger)' }}>
                  <Building size={14} />
                  <span>Debts & Liabilities</span>
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
                  {liabilities.map(l => (
                    <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{l.name}</span>
                      <span style={{ fontWeight: '600' }}>{formatCurrency(l.value, l.currency)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Total summary calculations */}
            <div style={{
              marginTop: '16px',
              padding: '16px',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-tertiary)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>CALCULATED NET WEALTH</span>
                <strong style={{ fontSize: '1.4rem', color: 'var(--success)' }}>
                  {formatCurrency(
                    assets.reduce((sum, a) => sum + convertCurrency(a.value, a.currency, user.currency), 0) - 
                    liabilities.reduce((sum, l) => sum + convertCurrency(l.value, l.currency, user.currency), 0),
                    user.currency
                  )}
                </strong>
              </div>
              <FileCheck size={36} style={{ color: 'var(--accent-primary)', opacity: '0.5' }} />
            </div>
          </div>
        </div>

        {/* Income Tax Summary Estimator */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="glass-card-title">
              <Percent size={18} style={{ color: 'var(--gold)' }} />
              <span>Tax Liabilities Estimator</span>
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Tax Deduction Standard Allowance ({user.currency})</label>
              <input
                type="number"
                className="form-input"
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
                placeholder="e.g. 14600"
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
                *Standard single deduction allowance reduces taxable capital.
              </span>
            </div>

            {/* Calculations Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Gross Income Tracked:</span>
                <strong style={{ color: 'var(--success)' }}>{formatCurrency(tax.totalIncome, user.currency)}</strong>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Standard Allowances:</span>
                <strong style={{ color: 'var(--danger)' }}>-{formatCurrency(tax.deductionVal, user.currency)}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Estimated Taxable Income:</span>
                <strong style={{ color: 'var(--text-primary)' }}>{formatCurrency(tax.taxableIncome, user.currency)}</strong>
              </div>

              <div style={{
                marginTop: '10px',
                padding: '14px',
                borderRadius: '8px',
                backgroundColor: 'rgba(250, 204, 21, 0.08)',
                border: '1px solid rgba(250, 204, 21, 0.15)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>ESTIMATED TAX PAYABLE</span>
                  <strong style={{ fontSize: '1.25rem', color: 'var(--gold)' }}>
                    {formatCurrency(tax.estimatedTax, user.currency)}
                  </strong>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>EFFECTIVE TAX RATE</span>
                  <strong style={{ color: 'var(--gold)', fontSize: '0.95rem' }}>
                    {tax.effectiveRate.toFixed(1)}%
                  </strong>
                </div>
              </div>
            </div>

            <div style={{
              padding: '12px',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-tertiary)',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <TrendingUp size={16} style={{ color: 'var(--success)' }} />
              <span>
                Simulated with 2026 progressive federal tax brackets. Always consult a Certified Financial Advisor for exact calculations.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Print PDF Custom Styles injection */}
      <style>{`
        @media print {
          body {
            background-color: #fff !important;
            color: #000 !important;
          }
          .navbar, .sidebar, .no-print, header, aside, button {
            display: none !important;
          }
          .main-wrapper {
            margin-left: 0 !important;
            padding: 0 !important;
          }
          .content-body {
            padding: 0 !important;
          }
          .glass-card {
            border: none !important;
            background: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          .grid-main {
            grid-template-columns: 1fr !important;
          }
          .print-area {
            display: block !important;
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Reports;
