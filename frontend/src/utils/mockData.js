// Mock financial data seeds for the Net Worth Tracker
export const INITIAL_USER = {
  name: 'Alex Mercer',
  email: 'alex.mercer@wealthflow.io',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  currency: 'USD',
  mfaEnabled: false,
  role: 'Standard', // Standard, Admin
  plan: 'Free', // Free, Go, Pro
  familyMembers: [
    { id: 'primary', name: 'Alex (Self)', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250', type: 'Primary' },
    { id: 'partner', name: 'Sarah (Spouse)', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250', type: 'Partner' },
    { id: 'shared', name: 'Shared Dashboard', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=250', type: 'Shared' }
  ]
};

export const INITIAL_ASSETS = [
  { id: 'ast-1', name: 'Chase Checking Account', type: 'Bank', value: 8450, currency: 'USD', details: 'Daily checking' },
  { id: 'ast-2', name: 'Ally Savings Account', type: 'Bank', value: 34200, currency: 'USD', details: 'Emergency fund (4.2% APY)' },
  { id: 'ast-3', name: 'Suburban Family Home', type: 'Real Estate', value: 450000, currency: 'USD', details: 'Estimated market price' },
  { id: 'ast-4', name: 'Physical Gold Bullion', type: 'Gold', value: 12800, currency: 'USD', details: '5oz bars stored in safe vault' },
  { id: 'ast-5', name: 'Tesla Model Y (2023)', type: 'Vehicle', value: 38000, currency: 'USD', details: 'Depreciated value' },
  { id: 'ast-6', name: 'Coinbase Crypto Wallet', type: 'Investments', value: 16500, currency: 'USD', details: 'BTC, ETH holdings' },
  { id: 'ast-7', name: 'Fidelity Brokerage Account', type: 'Investments', value: 92400, currency: 'USD', details: 'Index Funds, AAPL, TSLA' }
];

export const INITIAL_LIABILITIES = [
  { id: 'lia-1', name: '30-Year Home Mortgage', type: 'Mortgage', value: 295000, currency: 'USD', details: '3.75% fixed rate' },
  { id: 'lia-2', name: 'Chase Sapphire Credit Card', type: 'Credit Card', value: 2150, currency: 'USD', details: 'Current month dues' },
  { id: 'lia-3', name: 'Ally Car Loan', type: 'Auto Loan', value: 14800, currency: 'USD', details: '4.8% APR loan' }
];

export const INITIAL_TRANSACTIONS = [
  { id: 'tx-1', title: 'Monthly Salary Payment', category: 'Salary', type: 'income', amount: 6200, date: '2026-05-01', currency: 'USD', description: 'Tech Corp Direct Deposit' },
  { id: 'tx-2', title: 'Whole Foods Groceries', category: 'Food', type: 'expense', amount: 184.20, date: '2026-05-02', currency: 'USD', description: 'Weekly supply' },
  { id: 'tx-3', title: 'Monthly Home Mortgage EMI', category: 'Rent/Mortgage', type: 'expense', amount: 1650, date: '2026-05-03', currency: 'USD', description: 'Chase Auto-debit' },
  { id: 'tx-4', title: 'Netflix Subscription', category: 'Bills', type: 'expense', amount: 22.99, date: '2026-05-04', currency: 'USD', description: 'Premium Plan' },
  { id: 'tx-5', title: 'Freelance Frontend Contract', category: 'Freelance', type: 'income', amount: 1450, date: '2026-05-08', currency: 'USD', description: 'UI overhaul work' },
  { id: 'tx-6', title: 'Shell Gas Station fill-up', category: 'Travel', type: 'expense', amount: 48.50, date: '2026-05-10', currency: 'USD', description: 'Premium gas' },
  { id: 'tx-7', title: 'Nordstrom Shopping', category: 'Shopping', type: 'expense', amount: 210.00, date: '2026-05-12', currency: 'USD', description: 'Summer outfits' },
  { id: 'tx-8', title: 'AMC Theatre Tickets & Snacks', category: 'Entertainment', type: 'expense', amount: 55.40, date: '2026-05-15', currency: 'USD', description: 'Sci-fi movie night' },
  { id: 'tx-9', title: 'Quarterly Stock Dividends', category: 'Dividend', type: 'income', amount: 320.00, date: '2026-05-20', currency: 'USD', description: 'Fidelity ETF pay-out' }
];

export const INITIAL_INVESTMENTS = [
  { id: 'inv-1', symbol: 'AAPL', name: 'Apple Inc.', type: 'Stock', shares: 50, buyPrice: 155.20, currentPrice: 189.50 },
  { id: 'inv-2', symbol: 'TSLA', name: 'Tesla Inc.', type: 'Stock', shares: 40, buyPrice: 220.40, currentPrice: 178.60 },
  { id: 'inv-3', symbol: 'VOO', name: 'Vanguard S&P 500 ETF', type: 'ETF', shares: 120, buyPrice: 380.00, currentPrice: 472.30 },
  { id: 'inv-4', symbol: 'BTC', name: 'Bitcoin', type: 'Crypto', shares: 0.18, buyPrice: 42000.00, currentPrice: 68500.00 },
  { id: 'inv-5', symbol: 'ETH', name: 'Ethereum', type: 'Crypto', shares: 1.5, buyPrice: 2100.00, currentPrice: 3620.00 }
];

export const INITIAL_BUDGETS = {
  Food: 600,
  Bills: 400,
  Shopping: 500,
  Travel: 300,
  Entertainment: 250,
  'Rent/Mortgage': 2000
};

export const INITIAL_GOALS = [
  { id: 'gol-1', name: 'Secure Emergency Fund', target: 20000, current: 20000, deadline: '2026-12-31', linkedAsset: 'ast-2', category: 'Savings' },
  { id: 'gol-2', name: 'Mortgage Downpayment Payoff', target: 50000, current: 15000, deadline: '2028-06-30', linkedAsset: 'ast-1', category: 'Debt Payoff' },
  { id: 'gol-3', name: 'Luxury Cabin Trip Fund', target: 8000, current: 3200, deadline: '2026-10-15', linkedAsset: 'ast-2', category: 'Travel' }
];

export const INITIAL_REMINDERS = [
  { id: 'rem-1', title: 'Home Insurance Premium', amount: 180, dueDate: '2026-06-05', frequency: 'Annual', paid: false },
  { id: 'rem-2', title: 'Comcast Wifi Bill', amount: 89.99, dueDate: '2026-05-28', frequency: 'Monthly', paid: false },
  { id: 'rem-3', title: 'Gym Membership Renewal', amount: 65, dueDate: '2026-05-30', frequency: 'Monthly', paid: true }
];

export const INITIAL_AUDIT_LOGS = [
  { id: 'log-1', action: 'User registered account successfully', user: 'Alex Mercer', timestamp: '2026-05-01 09:12:04' },
  { id: 'log-2', action: 'Chase checking account connected via Plaid API Sandbox', user: 'Alex Mercer', timestamp: '2026-05-01 09:18:22' },
  { id: 'log-3', action: 'Fidelity Brokerage portfolio initialized with stocks & crypto', user: 'Alex Mercer', timestamp: '2026-05-01 10:20:15' },
  { id: 'log-4', action: 'MFA settings modified', user: 'Alex Mercer', timestamp: '2026-05-10 14:02:11' }
];
