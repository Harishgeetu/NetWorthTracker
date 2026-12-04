import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracker } from '../context/TrackerContext';
import { convertCurrency, formatCurrency } from '../utils/currency';
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Briefcase, 
  Target, 
  Activity,
  ShieldCheck
} from 'lucide-react';

const Dashboard = () => {
  const { 
    user, 
    assets, 
    liabilities, 
    transactions, 
    goals, 
    setActiveTab 
  } = useTracker();
  const navigate = useNavigate();

  // Core Calculations
  const totalAssetsVal = assets.reduce((sum, a) => sum + convertCurrency(a.value, a.currency, user.currency), 0);
  const totalLiabilitiesVal = liabilities.reduce((sum, l) => sum + convertCurrency(l.value, l.currency, user.currency), 0);
  const netWorthVal = totalAssetsVal - totalLiabilitiesVal;

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, user.currency), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, user.currency), 0);

  const netCashFlow = totalIncome - totalExpense;

  // Mock 6-Month Net Worth Growth Trend (Jan - Jun)
  // Let's adjust based on active Net Worth
  const growthTrend = [
    { month: 'Jan', val: netWorthVal * 0.88 },
    { month: 'Feb', val: netWorthVal * 0.91 },
    { month: 'Mar', val: netWorthVal * 0.94 },
    { month: 'Apr', val: netWorthVal * 0.97 },
    { month: 'May', val: netWorthVal * 1.00 }
  ];

  // SVG dimensions for Trend Graph
  const svgWidth = 500;
  const svgHeight = 180;
  const padding = 30;

  const maxVal = Math.max(...growthTrend.map(t => t.val)) * 1.1;
  const minVal = Math.min(...growthTrend.map(t => t.val)) * 0.9;
  const valRange = maxVal - minVal || 1;

  const getPoints = () => {
    return growthTrend.map((t, idx) => {
      const x = padding + (idx * (svgWidth - (padding * 2)) / (growthTrend.length - 1));
      const y = svgHeight - padding - ((t.val - minVal) * (svgHeight - (padding * 2)) / valRange);
      return { x, y };
    });
  };

  const points = getPoints();
  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  
  // Close the area path for fill gradient
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(svgHeight - padding).toFixed(1)} L ${points[0].x.toFixed(1)} ${(svgHeight - padding).toFixed(1)} Z`
    : '';

  return (
    <div className="animate-scale-in">
      {/* Metric Cards Grid */}
      <div className="grid-cols-4">
        <div className="glass-card" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Net Asset Capital</span>
            <Briefcase size={16} style={{ color: 'var(--accent-primary)' }} />
          </div>
          <div className="metric-value">{formatCurrency(totalAssetsVal, user.currency)}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Investments & gold holdings</span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--danger)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Owed Liabilities</span>
            <TrendingDown size={16} style={{ color: 'var(--danger)' }} />
          </div>
          <div className="metric-value">{formatCurrency(totalLiabilitiesVal, user.currency)}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mortgages & credit dues</span>
        </div>

        <div className="glass-card animate-fade-in" style={{ borderLeft: '4px solid var(--success)', background: 'linear-gradient(135deg, rgba(var(--success-rgb), 0.04) 0%, transparent 80%)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Net Wealth Position</span>
            <TrendingUp size={16} style={{ color: 'var(--success)' }} />
          </div>
          <div className="metric-value glow-text" style={{ color: 'var(--success)' }}>
            {formatCurrency(netWorthVal, user.currency)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Equity and liquid cash runway</span>
        </div>

        <div className="glass-card" style={{ borderLeft: `4px solid ${netCashFlow >= 0 ? 'var(--info)' : 'var(--danger)'}` }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Net Cash Flow</span>
            {netCashFlow >= 0 ? <ArrowUpRight size={16} style={{ color: 'var(--success)' }} /> : <ArrowDownLeft size={16} style={{ color: 'var(--danger)' }} />}
          </div>
          <div className="metric-value" style={{ color: netCashFlow >= 0 ? 'var(--info)' : 'var(--danger)' }}>
            {netCashFlow >= 0 ? '+' : ''}{formatCurrency(netCashFlow, user.currency)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Inflow minus expenses</span>
        </div>
      </div>

      {/* SVG Bezier Growth chart */}
      <div className="glass-card" style={{ marginBottom: '32px' }}>
        <div className="glass-card-header">
          <h2 className="glass-card-title">
            <TrendingUp size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>Net Worth Historical Trajectory</span>
          </h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: '600' }}>
            +12% growth over 5 months
          </span>
        </div>

        <div className="svg-chart-container">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} width="100%" height="100%">
            {/* Gradients */}
            <defs>
              <linearGradient id="glowGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal helper Gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const y = padding + (ratio * (svgHeight - (padding * 2)));
              return (
                <line 
                  key={i} 
                  x1={padding} 
                  y1={y} 
                  x2={svgWidth - padding} 
                  y2={y} 
                  className="chart-grid-line" 
                />
              );
            })}

            {/* Gradient Area under line */}
            <path d={areaPath} fill="url(#glowGrad)" />

            {/* Ticker trajectory line */}
            <path d={linePath} className="chart-line" stroke="var(--accent-primary)" />

            {/* Visual Ticker dots */}
            {points.map((p, idx) => (
              <circle 
                key={idx} 
                cx={p.x} 
                cy={p.y} 
                r="5" 
                fill="var(--bg-secondary)" 
                stroke="var(--accent-primary)" 
                strokeWidth="3" 
                style={{ cursor: 'pointer' }}
              />
            ))}

            {/* X Axis Month Labels */}
            {growthTrend.map((t, idx) => {
              const x = padding + (idx * (svgWidth - (padding * 2)) / (growthTrend.length - 1));
              return (
                <text 
                  key={idx} 
                  x={x} 
                  y={svgHeight - 10} 
                  textAnchor="middle" 
                  className="chart-axis-text"
                >
                  {t.month}
                </text>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Recent Ledger Transactions Feed */}
      <div className="glass-card">
        <div className="glass-card-header">
          <h2 className="glass-card-title">
            <Activity size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>Recent Incomes & Expenditures</span>
          </h2>
          <button 
            onClick={() => {
              setActiveTab('transactions');
              navigate('/transactions');
            }} 
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.75rem' }}
          >
            View Full Ledger
          </button>
        </div>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Title / Source</th>
                <th>Category</th>
                <th>Payment Date</th>
                <th>Amount Flow</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 4).map(t => {
                const isIncome = t.type === 'income';
                return (
                  <tr key={t.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: isIncome ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: isIncome ? 'var(--success)' : 'var(--danger)',
                          flexShrink: 0
                        }}>
                          {isIncome ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}
                        </div>
                        <div>
                          <div style={{ fontWeight: '600' }}>{t.title}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${isIncome ? 'badge-success' : 'badge-info'}`}>{t.category}</span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t.date}</td>
                    <td style={{ fontWeight: '700', color: isIncome ? 'var(--success)' : 'var(--danger)' }}>
                      {isIncome ? '+' : '-'}{formatCurrency(convertCurrency(t.amount, t.currency, user.currency), user.currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
