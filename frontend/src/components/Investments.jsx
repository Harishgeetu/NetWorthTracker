import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { formatCurrency } from '../utils/currency';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  BellRing,
  LineChart,
  PieChart as PieIcon,
  Trash2,
} from 'lucide-react';

const Investments = () => {
  const {
    user,
    investments,
    addInvestment,
    deleteInvestment,
    priceAlerts,
    addPriceAlert,
  } = useTracker();

  const [alertFormOpen, setAlertFormOpen] = useState(false);
  const [alertForm, setAlertForm] = useState({
    symbol: 'BTC',
    targetPrice: '',
    condition: 'above',
  });

  const [invModalOpen, setInvModalOpen] = useState(false);
  const [invForm, setInvForm] = useState({
    symbol: '',
    name: '',
    type: 'Stock',
    shares: '',
    buyPrice: '',
    currentPrice: '',
  });

  const totalCost = investments.reduce((sum, inv) => sum + inv.shares * inv.buyPrice, 0);
  const currentVal = investments.reduce((sum, inv) => sum + inv.shares * inv.currentPrice, 0);
  const totalGains = currentVal - totalCost;
  const totalROI = totalCost > 0 ? (totalGains / totalCost) * 100 : 0;

  const handleAlertSubmit = async (e) => {
    e.preventDefault();
    await addPriceAlert({
      ...alertForm,
      targetPrice: +alertForm.targetPrice,
    });
    setAlertFormOpen(false);
    setAlertForm({ symbol: investments[0]?.symbol || 'BTC', targetPrice: '', condition: 'above' });
  };

  const handleInvestmentSubmit = async (e) => {
    e.preventDefault();
    const res = await addInvestment({
      symbol: invForm.symbol.toUpperCase(),
      name: invForm.name,
      type: invForm.type,
      shares: +invForm.shares,
      buyPrice: +invForm.buyPrice,
      currentPrice: +invForm.currentPrice,
      currency: 'USD',
    });
    if (res?.success) {
      setInvModalOpen(false);
      setInvForm({ symbol: '', name: '', type: 'Stock', shares: '', buyPrice: '', currentPrice: '' });
    }
  };

  const categories = investments.reduce((acc, inv) => {
    const val = inv.shares * inv.currentPrice;
    acc[inv.type] = (acc[inv.type] || 0) + val;
    return acc;
  }, {});

  const totalAlloc = Object.values(categories).reduce((s, v) => s + v, 0);

  let accumAngle = 0;
  const donutSlices = Object.keys(categories).map((cat, idx) => {
    const val = categories[cat];
    const percentage = totalAlloc > 0 ? val / totalAlloc : 0;
    const strokeDash = `${(percentage * 100).toFixed(1)} ${100 - percentage * 100}`;
    const strokeOffset = 100 - accumAngle;
    accumAngle += percentage * 100;

    const colors = ['var(--accent-primary)', 'var(--accent-secondary)', 'var(--gold)', 'var(--success)', 'var(--info)'];
    return {
      cat,
      val,
      percent: percentage * 100,
      strokeDash,
      strokeOffset,
      color: colors[idx % colors.length],
    };
  });

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: '700', fontSize: '1.25rem', margin: 0 }}>
          Portfolio & Asset Allocation
        </h2>
        <button onClick={() => setInvModalOpen(true)} className="btn btn-primary">
          <Plus size={16} />
          <span>Add Investment</span>
        </button>
      </div>

      <div className="grid-cols-3">
        <div className="glass-card" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Portfolio Valuation</span>
            <LineChart size={18} style={{ color: 'var(--accent-primary)' }} />
          </div>
          <div className="metric-value">{formatCurrency(currentVal, user.currency)}</div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Invested Principal: {formatCurrency(totalCost, user.currency)}
          </span>
        </div>

        <div className="glass-card" style={{ borderLeft: `4px solid ${totalGains >= 0 ? 'var(--success)' : 'var(--danger)'}` }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Total Unrealized Gain</span>
            {totalGains >= 0 ? <TrendingUp size={18} style={{ color: 'var(--success)' }} /> : <TrendingDown size={18} style={{ color: 'var(--danger)' }} />}
          </div>
          <div className="metric-value" style={{ color: totalGains >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            {totalGains >= 0 ? '+' : ''}{formatCurrency(totalGains, user.currency)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Across stocks, ETFs and digital assets
          </span>
        </div>

        <div className="glass-card" style={{ borderLeft: `4px solid ${totalGains >= 0 ? 'var(--success)' : 'var(--danger)'}` }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Overall Return on Investment (ROI)</span>
            <TrendingUp size={18} style={{ color: 'var(--success)' }} />
          </div>
          <div className="metric-value" style={{ color: totalGains >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            {totalGains >= 0 ? '+' : ''}{totalROI.toFixed(2)}%
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Relative capital growth yield
          </span>
        </div>
      </div>

      <div className="grid-main">
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="glass-card-title">Real-Time Portfolio Tickers</h2>
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.7rem',
                color: 'var(--success)',
                backgroundColor: 'rgba(52, 211, 153, 0.08)',
                padding: '4px 8px',
                borderRadius: '20px',
                fontWeight: '600',
              }}
            >
              <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--success)', borderRadius: '50%' }} />
              Live Pricing Tickers Active
            </span>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Asset Class</th>
                  <th>Shares / Tokens</th>
                  <th>Purchase Price</th>
                  <th>Current Price</th>
                  <th>Current Value</th>
                  <th>Total Return</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {investments.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                      No investments recorded yet. Click "Add Investment" to track your portfolio in MongoDB.
                    </td>
                  </tr>
                ) : (
                  investments.map((inv) => {
                    const invVal = inv.shares * inv.currentPrice;
                    const invCost = inv.shares * inv.buyPrice;
                    const invGains = invVal - invCost;
                    const invROI = invCost > 0 ? (invGains / invCost) * 100 : 0;
                    const isProfit = invGains >= 0;

                    return (
                      <tr key={inv.id}>
                        <td>
                          <div>
                            <span style={{ fontWeight: '700', color: 'var(--accent-primary)' }}>{inv.symbol}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: '8px' }}>({inv.name})</span>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{inv.type} class</div>
                          </div>
                        </td>
                        <td style={{ fontWeight: '600' }}>{inv.shares}</td>
                        <td>{formatCurrency(inv.buyPrice, 'USD')}</td>
                        <td style={{ fontWeight: '700' }}>{formatCurrency(inv.currentPrice, 'USD')}</td>
                        <td style={{ fontWeight: '700' }}>{formatCurrency(invVal, 'USD')}</td>
                        <td style={{ fontWeight: '700', color: isProfit ? 'var(--success)' : 'var(--danger)' }}>
                          <div>{isProfit ? '+' : ''}{formatCurrency(invGains, 'USD')}</div>
                          <div style={{ fontSize: '0.7rem', fontWeight: '500' }}>{isProfit ? '+' : ''}{invROI.toFixed(1)}%</div>
                        </td>
                        <td>
                          <button onClick={() => deleteInvestment(inv.id)} className="btn-icon-only" title="Delete Investment">
                            <Trash2 size={14} />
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card">
            <div className="glass-card-header">
              <h2 className="glass-card-title">
                <PieIcon size={18} style={{ color: 'var(--accent-primary)' }} />
                <span>Asset Allocations</span>
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                <svg viewBox="0 0 42 42" width="100%" height="100%">
                  <circle cx="21" cy="21" r="15.91549430918954" fill="none" stroke="var(--bg-tertiary)" strokeWidth="4.2" />
                  {donutSlices.map((slice, i) => (
                    <circle
                      key={i}
                      cx="21"
                      cy="21"
                      r="15.91549430918954"
                      fill="none"
                      stroke={slice.color}
                      strokeWidth="4.2"
                      strokeDasharray={slice.strokeDash}
                      strokeDashoffset={slice.strokeOffset}
                    />
                  ))}
                </svg>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', lineHeight: '1' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: '700', color: 'var(--text-muted)' }}>PORTFOLIO</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: '1' }}>
                {donutSlices.length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>No holdings to display</span>
                ) : (
                  donutSlices.map((slice, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: slice.color }} />
                      <span style={{ fontWeight: '600' }}>{slice.cat}:</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{slice.percent.toFixed(0)}%</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="glass-card">
            <div className="glass-card-header">
              <h2 className="glass-card-title">
                <BellRing size={18} style={{ color: 'var(--gold)' }} />
                <span>Price Alerts Feed</span>
              </h2>
              <button
                onClick={() => setAlertFormOpen(true)}
                className="btn btn-primary"
                style={{ padding: '4px 8px', fontSize: '0.7rem' }}
              >
                Create Alert
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
              {priceAlerts.length === 0 ? (
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>No price triggers active</p>
              ) : (
                priceAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      backgroundColor: 'var(--bg-tertiary)',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                    }}
                  >
                    <span style={{ fontWeight: '600' }}>{alert.symbol}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      Trigger if {alert.condition} <strong style={{ color: 'var(--accent-primary)' }}>${alert.targetPrice}</strong>
                    </span>
                    <span className={`badge ${alert.triggered ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '0.6rem' }}>
                      {alert.triggered ? 'Triggered' : 'Active'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Investment Modal */}
      {invModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Add Investment Holding</h3>
              <button onClick={() => setInvModalOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            <form onSubmit={handleInvestmentSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Ticker Symbol</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="AAPL, BTC, VOO..."
                      value={invForm.symbol}
                      onChange={(e) => setInvForm({ ...invForm, symbol: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Asset Class</label>
                    <select
                      className="form-select"
                      value={invForm.type}
                      onChange={(e) => setInvForm({ ...invForm, type: e.target.value })}
                    >
                      <option value="Stock">Stock</option>
                      <option value="ETF">ETF</option>
                      <option value="Crypto">Crypto</option>
                      <option value="Mutual Fund">Mutual Fund</option>
                      <option value="Bond">Bond</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Name / Company</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Apple Inc."
                    value={invForm.name}
                    onChange={(e) => setInvForm({ ...invForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Shares / Units</label>
                    <input
                      type="number"
                      step="any"
                      className="form-input"
                      value={invForm.shares}
                      onChange={(e) => setInvForm({ ...invForm, shares: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Buy Price ($)</label>
                    <input
                      type="number"
                      step="any"
                      className="form-input"
                      value={invForm.buyPrice}
                      onChange={(e) => setInvForm({ ...invForm, buyPrice: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Current Price ($)</label>
                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    value={invForm.currentPrice}
                    onChange={(e) => setInvForm({ ...invForm, currentPrice: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setInvModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Holding</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Price Alert Dialog Modal */}
      {alertFormOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '380px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Configure Price Trigger</h3>
              <button onClick={() => setAlertFormOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            <form onSubmit={handleAlertSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Ticker Symbol</label>
                  <input
                    type="text"
                    className="form-input"
                    value={alertForm.symbol}
                    onChange={(e) => setAlertForm({ ...alertForm, symbol: e.target.value.toUpperCase() })}
                    placeholder="BTC, AAPL, VOO..."
                    required
                  />
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Condition</label>
                    <select
                      className="form-input"
                      value={alertForm.condition}
                      onChange={(e) => setAlertForm({ ...alertForm, condition: e.target.value })}
                    >
                      <option value="above">Price rises above</option>
                      <option value="below">Price falls below</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Target Trigger Price ($)</label>
                    <input
                      type="number"
                      step="any"
                      className="form-input"
                      value={alertForm.targetPrice}
                      onChange={(e) => setAlertForm({ ...alertForm, targetPrice: e.target.value })}
                      placeholder="e.g. 70000"
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setAlertFormOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Alert Trigger</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Investments;
