import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { convertCurrency, formatCurrency } from '../utils/currency';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  TrendingUp, 
  TrendingDown, 
  Link2, 
  Building, 
  Wallet2, 
  Gem, 
  Car, 
  Coins,
  Search,
  Check
} from 'lucide-react';

const AccountManager = () => {
  const { 
    user, 
    assets, addAsset, editAsset, deleteAsset,
    liabilities, addLiability, editLiability, deleteLiability,
    linkBankAccountPlaid
  } = useTracker();

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [assetModalOpen, setAssetModalOpen] = useState(false);
  const [liabilityModalOpen, setLiabilityModalOpen] = useState(false);
  const [plaidModalOpen, setPlaidModalOpen] = useState(false);
  
  // Form values state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [assetForm, setAssetForm] = useState({ name: '', type: 'Bank', value: '', currency: 'USD', details: '' });
  const [liabilityForm, setLiabilityForm] = useState({ name: '', type: 'Credit Card', value: '', currency: 'USD', details: '' });

  // Plaid loading sandbox state
  const [linkingBank, setLinkingBank] = useState('');
  const [plaidSyncing, setPlaidSyncing] = useState(false);

  // Asset types & Liability types
  const ASSET_TYPES = ['Bank', 'Real Estate', 'Gold', 'Vehicle', 'Investments', 'Cash'];
  const LIABILITY_TYPES = ['Mortgage', 'Credit Card', 'Auto Loan', 'Student Loan', 'Other'];

  const getAssetIcon = (type) => {
    switch (type) {
      case 'Bank': return <Wallet2 size={16} />;
      case 'Real Estate': return <Building size={16} />;
      case 'Gold': return <Gem size={16} />;
      case 'Vehicle': return <Car size={16} />;
      case 'Investments': return <TrendingUp size={16} />;
      default: return <Coins size={16} />;
    }
  };

  // Calculations relative to user currency preference
  const totalAssetsVal = assets.reduce((sum, a) => {
    return sum + convertCurrency(a.value, a.currency, user.currency);
  }, 0);

  const totalLiabilitiesVal = liabilities.reduce((sum, l) => {
    return sum + convertCurrency(l.value, l.currency, user.currency);
  }, 0);

  const netWorthVal = totalAssetsVal - totalLiabilitiesVal;

  const handleAssetSubmit = (e) => {
    e.preventDefault();
    const payload = { ...assetForm, value: +assetForm.value };
    if (isEditMode) {
      editAsset(editId, payload);
    } else {
      addAsset(payload);
    }
    setAssetModalOpen(false);
    resetAssetForm();
  };

  const handleLiabilitySubmit = (e) => {
    e.preventDefault();
    const payload = { ...liabilityForm, value: +liabilityForm.value };
    if (isEditMode) {
      editLiability(editId, payload);
    } else {
      addLiability(payload);
    }
    setLiabilityModalOpen(false);
    resetLiabilityForm();
  };

  const openEditAsset = (a) => {
    setIsEditMode(true);
    setEditId(a.id);
    setAssetForm({ name: a.name, type: a.type, value: a.value, currency: a.currency, details: a.details });
    setAssetModalOpen(true);
  };

  const openEditLiability = (l) => {
    setIsEditMode(true);
    setEditId(l.id);
    setLiabilityForm({ name: l.name, type: l.type, value: l.value, currency: l.currency, details: l.details });
    setLiabilityModalOpen(true);
  };

  const resetAssetForm = () => {
    setIsEditMode(false);
    setEditId(null);
    setAssetForm({ name: '', type: 'Bank', value: '', currency: 'USD', details: '' });
  };

  const resetLiabilityForm = () => {
    setIsEditMode(false);
    setEditId(null);
    setLiabilityForm({ name: '', type: 'Credit Card', value: '', currency: 'USD', details: '' });
  };

  const triggerPlaidSync = async (bankName) => {
    setLinkingBank(bankName);
    setPlaidSyncing(true);
    await linkBankAccountPlaid(bankName);
    setPlaidSyncing(false);
    setPlaidModalOpen(false);
    setLinkingBank('');
  };

  const filteredAssets = assets.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLiabilities = liabilities.filter(l => 
    l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      {/* Search and Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '38px' }}
            placeholder="Search accounts (checking, gold, mortgage...)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => setPlaidModalOpen(true)} className="btn btn-secondary">
            <Link2 size={16} />
            <span>Connect Bank (Plaid)</span>
          </button>
          <button onClick={() => { resetAssetForm(); setAssetModalOpen(true); }} className="btn btn-primary">
            <Plus size={16} />
            <span>Add Asset</span>
          </button>
          <button onClick={() => { resetLiabilityForm(); setLiabilityModalOpen(true); }} className="btn btn-danger" style={{ color: '#fff', backgroundColor: 'var(--danger)' }}>
            <Plus size={16} />
            <span>Add Liability</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid-cols-3">
        <div className="glass-card" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Total Assets</span>
            <TrendingUp size={20} style={{ color: 'var(--success)' }} />
          </div>
          <div className="metric-value" style={{ color: 'var(--accent-primary)' }}>
            {formatCurrency(totalAssetsVal, user.currency)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Across {assets.length} financial resource classes
          </span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--danger)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Total Liabilities</span>
            <TrendingDown size={20} style={{ color: 'var(--danger)' }} />
          </div>
          <div className="metric-value" style={{ color: 'var(--danger)' }}>
            {formatCurrency(totalLiabilitiesVal, user.currency)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Mortgages, cards and dues outstanding
          </span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--success)', background: 'linear-gradient(135deg, rgba(var(--success-rgb), 0.05) 0%, transparent 80%)' }}>
          <div className="glass-card-header">
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Calculated Net Worth</span>
            <TrendingUp size={20} style={{ color: 'var(--success)' }} />
          </div>
          <div className="metric-value glow-text" style={{ color: 'var(--success)' }}>
            {formatCurrency(netWorthVal, user.currency)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Net liquidity and equity available
          </span>
        </div>
      </div>

      {/* Main Grid Tables */}
      <div className="grid-cols-2">
        {/* Assets Panel */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="glass-card-title">Assets Balance Sheet</h2>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Type</th>
                  <th>Current Balance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No asset accounts found</td>
                  </tr>
                ) : (
                  filteredAssets.map(a => (
                    <tr key={a.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ color: 'var(--accent-primary)', display: 'flex' }}>
                            {getAssetIcon(a.type)}
                          </div>
                          <div>
                            <div style={{ fontWeight: '600' }}>{a.name}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{a.details}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-info">{a.type}</span>
                      </td>
                      <td style={{ fontWeight: '700', color: 'var(--success)' }}>
                        {formatCurrency(convertCurrency(a.value, a.currency, user.currency), user.currency)}
                        {a.currency !== user.currency && (
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '400' }}>
                            {a.value} {a.currency}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button onClick={() => openEditAsset(a)} className="btn-icon-only" style={{ width: '28px', height: '28px' }}>
                            <Edit3 size={12} />
                          </button>
                          <button onClick={() => deleteAsset(a.id)} className="btn-icon-only btn-danger" style={{ width: '28px', height: '28px', background: 'none' }}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Liabilities Panel */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="glass-card-title" style={{ color: 'var(--danger)' }}>Outstanding Liabilities</h2>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Debt Account</th>
                  <th>Type</th>
                  <th>Amount Owed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLiabilities.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No liabilities tracked</td>
                  </tr>
                ) : (
                  filteredLiabilities.map(l => (
                    <tr key={l.id}>
                      <td>
                        <div>
                          <div style={{ fontWeight: '600' }}>{l.name}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{l.details}</div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-danger">{l.type}</span>
                      </td>
                      <td style={{ fontWeight: '700', color: 'var(--danger)' }}>
                        {formatCurrency(convertCurrency(l.value, l.currency, user.currency), user.currency)}
                        {l.currency !== user.currency && (
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '400' }}>
                            {l.value} {l.currency}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button onClick={() => openEditLiability(l)} className="btn-icon-only" style={{ width: '28px', height: '28px' }}>
                            <Edit3 size={12} />
                          </button>
                          <button onClick={() => deleteLiability(l.id)} className="btn-icon-only btn-danger" style={{ width: '28px', height: '28px', background: 'none' }}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Asset Modal Dialog */}
      {assetModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">{isEditMode ? 'Modify Asset' : 'Add Wealth Asset'}</h3>
              <button onClick={() => setAssetModalOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            <form onSubmit={handleAssetSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Asset Account Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={assetForm.name}
                    onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
                    placeholder="e.g. Chase Checkings, Gold Bullion"
                    required
                  />
                </div>
                
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Asset Classification</label>
                    <select
                      className="form-input"
                      value={assetForm.type}
                      onChange={(e) => setAssetForm({ ...assetForm, type: e.target.value })}
                    >
                      {ASSET_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Origin Currency</label>
                    <select
                      className="form-input"
                      value={assetForm.currency}
                      onChange={(e) => setAssetForm({ ...assetForm, currency: e.target.value })}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Current Value / Balance</label>
                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    value={assetForm.value}
                    onChange={(e) => setAssetForm({ ...assetForm, value: e.target.value })}
                    placeholder="e.g. 5000"
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Account Notes / Details</label>
                  <input
                    type="text"
                    className="form-input"
                    value={assetForm.details}
                    onChange={(e) => setAssetForm({ ...assetForm, details: e.target.value })}
                    placeholder="Optional short description"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setAssetModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">{isEditMode ? 'Save Changes' : 'Record Asset'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Liability Modal Dialog */}
      {liabilityModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">{isEditMode ? 'Modify Liability' : 'Add Liability Debt'}</h3>
              <button onClick={() => setLiabilityModalOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            <form onSubmit={handleLiabilitySubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Liability Account Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={liabilityForm.name}
                    onChange={(e) => setLiabilityForm({ ...liabilityForm, name: e.target.value })}
                    placeholder="e.g. Mortgage Debt, Credit Card bill"
                    required
                  />
                </div>
                
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Liability Class</label>
                    <select
                      className="form-input"
                      value={liabilityForm.type}
                      onChange={(e) => setLiabilityForm({ ...liabilityForm, type: e.target.value })}
                    >
                      {LIABILITY_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Origin Currency</label>
                    <select
                      className="form-input"
                      value={liabilityForm.currency}
                      onChange={(e) => setLiabilityForm({ ...liabilityForm, currency: e.target.value })}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Current Outstanding Balance</label>
                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    value={liabilityForm.value}
                    onChange={(e) => setLiabilityForm({ ...liabilityForm, value: e.target.value })}
                    placeholder="e.g. 1500"
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Account Notes / Interest Rate</label>
                  <input
                    type="text"
                    className="form-input"
                    value={liabilityForm.details}
                    onChange={(e) => setLiabilityForm({ ...liabilityForm, details: e.target.value })}
                    placeholder="e.g. 4.2% fixed interest rate"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setLiabilityModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--danger)' }}>{isEditMode ? 'Save Changes' : 'Record Liability'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Plaid API Connecting Dialog */}
      {plaidModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <div className="modal-header">
              <h3 className="modal-title">Link Account via Plaid</h3>
              <button onClick={() => setPlaidModalOpen(false)} className="modal-close-btn">&times;</button>
            </div>
            <div className="modal-body" style={{ padding: '32px 24px' }}>
              {plaidSyncing ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: '45px',
                    height: '45px',
                    border: '3px solid var(--border-color)',
                    borderTopColor: 'var(--accent-primary)',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    marginBottom: '16px'
                  }} />
                  <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>Exchanging credentials with {linkingBank}...</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>Encrypting bank tokens securely...</span>
                </div>
              ) : (
                <div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    Select your bank below to sync checking and savings balances securely in the sandbox.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {['Chase Bank', 'Bank of America', 'Wells Fargo', 'Capital One'].map(bank => (
                      <button
                        key={bank}
                        onClick={() => triggerPlaidSync(bank)}
                        className="btn btn-secondary w-full"
                        style={{ justifyContent: 'space-between', padding: '12px 16px' }}
                      >
                        <span style={{ fontWeight: '600' }}>{bank}</span>
                        <Link2 size={14} style={{ color: 'var(--accent-primary)' }} />
                      </button>
                    ))}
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

export default AccountManager;
