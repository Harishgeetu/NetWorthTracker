import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { formatCurrency, convertCurrency } from '../utils/currency';
import { 
  Cpu, 
  Sparkles, 
  Mail, 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert, 
  ShieldCheck, 
  ArrowRight,
  Send,
  CheckCircle2
} from 'lucide-react';

const AIAdvisor = () => {
  const { user, assets, liabilities, transactions } = useTracker();
  
  // Email simulation states
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // 1. Calculate Core Financial Metrics
  const totalAssetsVal = assets.reduce((sum, a) => sum + convertCurrency(a.value, a.currency, user.currency), 0);
  const totalLiabilitiesVal = liabilities.reduce((sum, l) => sum + convertCurrency(l.value, l.currency, user.currency), 0);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, user.currency), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, user.currency), 0);

  // A. Savings Rate
  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

  // B. Safety Runway (months covered by liquid bank assets)
  const bankBalances = assets
    .filter(a => a.type === 'Bank' || a.type === 'Cash')
    .reduce((sum, a) => sum + convertCurrency(a.value, a.currency, user.currency), 0);
  
  const monthlyExpenseAverage = totalExpense > 0 ? totalExpense : 1500; // fallback default
  const safetyRunwayMonths = bankBalances / monthlyExpenseAverage;

  // C. Debt-to-Asset Ratio
  const debtToAsset = totalAssetsVal > 0 ? (totalLiabilitiesVal / totalAssetsVal) * 100 : 0;

  // 2. Dynamic Rule-Based AI Engine
  const generateInsights = () => {
    const list = [];

    // Debt rules
    if (debtToAsset > 50) {
      list.push({
        type: 'danger',
        title: 'High Leverage Warning',
        text: `Your Debt-to-Asset ratio is at ${debtToAsset.toFixed(1)}%. Debt represents more than half of your holdings. Prioritize paying off high-interest credit card debt immediately to preserve equity.`,
        recommendation: 'Target Chase Sapphire Card outstanding dues with extrachecking balances.'
      });
    } else if (debtToAsset > 0 && debtToAsset <= 25) {
      list.push({
        type: 'success',
        title: 'Excellent Leverage Ratio',
        text: `Your Debt-to-Asset ratio is outstanding at ${debtToAsset.toFixed(1)}%. You have robust asset coverage relative to liabilities.`,
        recommendation: 'Keep maintaining current mortgage amortization schedules.'
      });
    }

    // Runway rules
    if (safetyRunwayMonths < 3) {
      list.push({
        type: 'warning',
        title: 'Vulnerable Liquid Runway',
        text: `Your cash safety buffer covers only ${safetyRunwayMonths.toFixed(1)} months of average expense outlays. A standard secure runway should cover 3 to 6 months of living expenses.`,
        recommendation: 'Allocate monthly freelance checking income to emergency savings goals.'
      });
    } else {
      list.push({
        type: 'success',
        title: 'Robust Safety Cushion',
        text: `Your bank reserves cover ${safetyRunwayMonths.toFixed(1)} months of living expenses! This gives you substantial safety buffer.`,
        recommendation: 'Consider allocating excess monthly capital to index portfolio holdings.'
      });
    }

    // Savings rate rules
    if (savingsRate < 15) {
      list.push({
        type: 'warning',
        title: 'Savings Output Needs Tuning',
        text: `Your current monthly savings rate is at ${savingsRate.toFixed(1)}%. We recommend targetting at least a 20% savings threshold.`,
        recommendation: 'Trim monthly Shopping and Entertainment budgets by 10-15%.'
      });
    } else {
      list.push({
        type: 'success',
        title: 'Outstanding Savings Output',
        text: `Superb! You are saving ${savingsRate.toFixed(1)}% of gross monthly earnings. This capital is crucial for compounding wealth.`,
        recommendation: 'Keep automating recurring checking transfers.'
      });
    }

    return list;
  };

  const insights = generateInsights();

  // Email triggers via mailto link
  const triggerEmailSummary = () => {
    setEmailSending(true);
    
    const subject = encodeURIComponent("Monthly Wealth Flow Statement Recap");
    const body = encodeURIComponent(
`Hi ${user.name},

Here is your dynamic financial status report recap. We noticed robust activity in checking resources:

----------------------------------------
WEALTHFLOW LEDGER
Compounding wealth intelligence
----------------------------------------

TOTAL ASSETS: ${formatCurrency(totalAssetsVal, 'USD')}
SAVINGS RATE: ${savingsRate.toFixed(0)}%

Advisor Target: Runway safety cushion covers ${safetyRunwayMonths.toFixed(1)} months. Index portfolio allocation recommended.

----------------------------------------
WealthFlow Inc. - 128 Financial Sq, SF, CA
`
    );

    // Open system default mail client
    window.location.href = `mailto:${user.email}?subject=${subject}&body=${body}`;

    setTimeout(() => {
      setEmailSending(false);
      setEmailSent(true);
    }, 1000);
  };

  return (
    <div className="animate-fade-in">
      {/* Top dashboard summary header */}
      <div className="grid-cols-3">
        <div className="glass-card" style={{ borderLeft: `4px solid ${savingsRate >= 15 ? 'var(--success)' : 'var(--warning)'}` }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Computed Savings Rate</span>
            {savingsRate >= 15 ? <ShieldCheck size={18} style={{ color: 'var(--success)' }} /> : <ShieldAlert size={18} style={{ color: 'var(--warning)' }} />}
          </div>
          <div className="metric-value">
            {savingsRate.toFixed(1)}%
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Net monthly saved: {formatCurrency(netSavings, user.currency)}
          </span>
        </div>

        <div className="glass-card" style={{ borderLeft: `4px solid ${safetyRunwayMonths >= 3 ? 'var(--success)' : 'var(--danger)'}` }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Safety Buffer Runway</span>
            {safetyRunwayMonths >= 3 ? <ShieldCheck size={18} style={{ color: 'var(--success)' }} /> : <ShieldAlert size={18} style={{ color: 'var(--danger)' }} />}
          </div>
          <div className="metric-value">
            {safetyRunwayMonths.toFixed(1)} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Months</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Cash equivalents: {formatCurrency(bankBalances, user.currency)}
          </span>
        </div>

        <div className="glass-card" style={{ borderLeft: `4px solid ${debtToAsset <= 30 ? 'var(--success)' : 'var(--danger)'}` }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Debt-to-Asset Leverage</span>
            {debtToAsset <= 30 ? <ShieldCheck size={18} style={{ color: 'var(--success)' }} /> : <ShieldAlert size={18} style={{ color: 'var(--danger)' }} />}
          </div>
          <div className="metric-value">
            {debtToAsset.toFixed(1)}%
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Net assets equity cover: {(100 - debtToAsset).toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Dynamic AI Insights Feed */}
      <div className="grid-main">
        {/* Core Advisor feedback */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="glass-card-title">
              <Cpu size={18} style={{ color: 'var(--accent-primary)' }} />
              <span>AI Coaching Recommendations</span>
            </h2>
            <span style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.7rem',
              color: 'var(--accent-secondary)',
              backgroundColor: 'rgba(34, 211, 238, 0.08)',
              padding: '4px 8px',
              borderRadius: '20px',
              fontWeight: '600'
            }}>
              <Sparkles size={12} />
              AI Cognitive Model Active
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {insights.map((insight, idx) => (
              <div key={idx} style={{
                padding: '18px',
                borderRadius: '12px',
                backgroundColor: 'var(--bg-tertiary)',
                borderLeft: `4px solid ${insight.type === 'success' ? 'var(--success)' : insight.type === 'warning' ? 'var(--warning)' : 'var(--danger)'}`
              }}>
                <h4 style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.95rem', margin: '0 0 8px', fontWeight: '700' }}>
                  {insight.type === 'success' ? <ShieldCheck size={16} style={{ color: 'var(--success)' }} /> : <ShieldAlert size={16} style={{ color: insight.type === 'warning' ? 'var(--warning)' : 'var(--danger)' }} />}
                  <span>{insight.title}</span>
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 12px' }}>
                  {insight.text}
                </p>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.8rem',
                  color: 'var(--accent-primary)',
                  fontWeight: '600',
                  borderTop: '1px dashed var(--border-color)',
                  paddingTop: '10px'
                }}>
                  <span>Advisor Tip:</span>
                  <span>{insight.recommendation}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Email Summary Triggers Card */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid var(--border-color)', background: 'linear-gradient(135deg, rgba(var(--accent-primary-rgb), 0.04) 0%, transparent 80%)' }}>
          <div>
            <div style={{
              width: '45px',
              height: '45px',
              borderRadius: '50%',
              backgroundColor: 'rgba(var(--accent-primary-rgb), 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-primary)',
              marginBottom: '16px'
            }}>
              <Mail size={22} />
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: '700', fontSize: '1.05rem', margin: '0 0 6px' }}>
              Monthly Email Reports
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: '1.4', margin: '0 0 20px' }}>
              Simulate mailing a fully formatted, automated HTML summary breakdown to your registered email inbox.
            </p>
          </div>

          <button 
            onClick={() => { setEmailModalOpen(true); setEmailSent(false); }}
            className="btn btn-primary w-full"
          >
            <span>Email Report Statement</span>
            <Mail size={16} />
          </button>
        </div>
      </div>

      {/* Interactive Email Summary Viewport Overlay */}
      {emailModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Sent Mail Viewer Portal</h3>
              <button onClick={() => setEmailModalOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            
            <div className="modal-body" style={{ padding: '24px', backgroundColor: '#0f172a', color: '#f8fafc' }}>
              {emailSending ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    border: '3px solid #1e293b',
                    borderTopColor: 'var(--accent-primary)',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    marginBottom: '16px'
                  }} />
                  <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>Initializing SMTP server link...</span>
                </div>
              ) : emailSent ? (
                <div style={{ textAlign: 'center', padding: '30px 0' }}>
                  <CheckCircle2 size={45} style={{ color: 'var(--success)', margin: '0 auto 16px' }} />
                  <h4 style={{ fontSize: '1.1rem', fontWeight: '700', margin: '0 0 6px' }}>Email Transmitted Successfully!</h4>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', maxWidth: '320px', margin: '0 auto 20px' }}>
                    A responsive HTML statement recap has been delivered to <strong>{user.email}</strong>.
                  </p>
                  <button onClick={() => setEmailSent(false)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                    View Template Recipient
                  </button>
                </div>
              ) : (
                /* HTML Email viewport simulator */
                <div>
                  <div style={{
                    backgroundColor: '#1e293b',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    color: '#cbd5e1',
                    marginBottom: '20px',
                    border: '1px solid #334155'
                  }}>
                    <div><strong>From:</strong> harishgeetu886@gmail.com (Nodemailer Client)</div>
                    <div style={{ marginTop: '4px' }}><strong>To:</strong> {user.email}</div>
                    <div style={{ marginTop: '4px' }}><strong>Subject:</strong> Monthly Wealth Flow Statement Recap</div>
                  </div>

                  {/* Sent Email Layout Viewport */}
                  <div style={{
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    padding: '24px',
                    borderRadius: '8px',
                    fontFamily: 'sans-serif'
                  }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', borderBottom: '2px solid #6366f1', paddingBottom: '16px', marginBottom: '20px' }}>
                      <strong style={{ fontSize: '1.25rem', color: '#6366f1', textTransform: 'uppercase', letterSpacing: '1px' }}>WealthFlow Ledger</strong>
                      <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '4px' }}>Compounding wealth intelligence</div>
                    </div>

                    <p style={{ fontSize: '0.85rem', margin: '0 0 16px' }}>Hi <strong>{user.name}</strong>,</p>
                    <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: '1.4', margin: '0 0 20px' }}>
                      Here is your dynamic financial status report recap. We noticed robust activity in checking resources:
                    </p>

                    {/* Quick values grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                      <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '6px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                        <span style={{ display: 'block', fontSize: '0.65rem', color: '#64748b' }}>TOTAL ASSETS</span>
                        <strong style={{ fontSize: '1.05rem', color: '#10b981' }}>{formatCurrency(totalAssetsVal, 'USD')}</strong>
                      </div>
                      <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '6px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                        <span style={{ display: 'block', fontSize: '0.65rem', color: '#64748b' }}>SAVINGS RATE</span>
                        <strong style={{ fontSize: '1.05rem', color: '#6366f1' }}>{savingsRate.toFixed(0)}%</strong>
                      </div>
                    </div>

                    <div style={{ backgroundColor: '#e0e7ff', padding: '12px', borderRadius: '6px', fontSize: '0.78rem', color: '#3730a3', margin: '0 0 20px' }}>
                      <strong>Advisor Target:</strong> Runway safety cushion covers {safetyRunwayMonths.toFixed(1)} months. Index portfolio allocation recommended.
                    </div>

                    <p style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center', margin: '20px 0 0', borderTop: '1px solid #cbd5e1', paddingTop: '12px' }}>
                      WealthFlow Inc. - 128 Financial Sq, SF, CA
                    </p>
                  </div>

                  <button 
                    onClick={triggerEmailSummary}
                    className="btn btn-primary w-full"
                    style={{ marginTop: '20px' }}
                  >
                    <Send size={14} />
                    <span>Transmit SMTP Mail</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAdvisor;
