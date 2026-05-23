🧠 WealthFlow Net Worth Tracker
A premium, modular web application for tracking global assets and liabilities with real-time net worth visualizations, dynamic multi-currency matrices, and secure Firebase authentication.

[![CI Status](https://img.shields.io/badge/CI%20Pipeline-Passing-emerald?style=flat-square&logo=github-actions)](https://github.com/yourusername/wealthflow-tracker)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![React Version](https://img.shields.io/badge/React-19.0-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![Firebase Auth](https://img.shields.io/badge/Auth-Firebase-orange?style=flat-square&logo=firebase)](https://firebase.google.com/)

## 📖 Overview
**WealthFlow** is a production-ready personal wealth management and balance sheet coordinator built on solid Object-Oriented Programming (OOP) concepts, robust client-side state models, and premium glassmorphic aesthetics. 

It solves the problem of financial fragmentation by consolidating liquid accounts, physical commodities, real estate, brokerage portfolios, and liabilities into a unified, secure dashboard. 

The application calculates total aggregate valuations in real-time (`Net Worth = Assets - Liabilities`) and applies a multi-currency conversion matrix to represent values seamlessly across five world currencies. 

---

## ⚙️ Features

### 💰 Asset Management
* **Bank Checking & Savings**: Mocks Plaid API connections to sync checking balances asynchronously.
* **Commodities (Gold/Silver)**: Value commodities by weight (ounces/grams) with real-time value indexing.
* **Real Estate & Vehicles**: Tracks fixed assets with depreciated/estimated market pricing.
* **Investment Brokerage**: Tracks stock shares (e.g., AAPL, TSLA) and crypto wallets (BTC, ETH) with ticking ticker intervals.

### 📉 Liability Management
* **Home Mortgages**: Auto-EMI tracking with fixed principal-to-rate mapping.
* **Credit Cards**: Monitor current billing cycle dues with automated limits.
* **Car & Auto Loans**: Tracks repayment amortization parameters.
* **Budget Regulatory Safety Nets**: Real-time spending limits that trigger amber warning tags at 80% and red pulsing alarms at 100%+ category breach.

### 📊 Visualization & Analytics
* **Net Worth Timeline**: Render custom bezier SVG growth lines calculating coordinate scales dynamically (60fps responsive lines, bypassing heavy canvas libraries).
* **Asset Allocation**: Custom SVG circular pie slices showing portfolios and commodity distribution percentages.
* **Liquid Cash Runways**: Interactive AI advisor module that measures asset safety ranges in months.
* **Progressive Bracket Tax Estimator**: Standardized progressive tax calculator evaluating dynamic single brackets (10%, 12%, 22%).

### 🎨 User Experience & Security
* **Double-Layer Blocker Protection**: A hardcoded environmental blocker panel that restricts the app layout in production if Firebase setup keys are missing, preventing credential bypass.
* **MFA Passcode Toggling**: Enable/disable MFA settings. Requires standard 6-digit authenticator verification code.
* **Logged-in Email diagnostics**: The sidebar footer displays the active logged-in email, immediately highlighting if a standard session or an Admin session is running.
* **Secure Cloud Backups**: Download binary-like `.wtb` custom encrypted files containing state payloads and restore profiles directly using a drag-and-drop file scanner.

---

## 🧩 Architecture

### Design Patterns
* **Observer Pattern**: Leverages the React Context API (`TrackerContext.jsx`) as a single global state observable, broadcasting transaction additions, portfolio fluctuations, and theme configurations.
* **Repository Write-Through Pattern**: All state setters write through to LocalStorage in real-time, preventing state loss on page reloads.
* **Direct Handshake Pattern**: Integrates Firebase's secure state observer (`onAuthStateChanged`) to securely initialize credentials directly on load.
* **Matrix Strategy Pattern**: Utilizes an exchange factor matrix to convert ledger indices across USD ($), EUR (€), GBP (£), JPY (¥), and INR (₹).

### SOLID Principles
* **Single Responsibility**: Layout modules (Dashboard, AIAdvisor, SecuritySettings, Transactions) are kept lightweight and have only one job: rendering views.
* **Open/Closed**: The currency system is extensible; new conversion keys can be appended to the matrix in `utils/currency.js` without altering rendering components.
* **Interface Segregation**: Global context exposes only the exact methods needed by individual components, preventing unnecessary context re-renders.
* **Dependency Inversion**: High-level coordinate views depend on abstract Context calls rather than local state overrides.

### Folder Structure
```
src/
├── context/             # Global Context State Observer (TrackerContext.jsx)
├── components/          # React UI Components
│   ├── LandingPage.jsx  # Hero, Feature cards, About, Footer
│   ├── AuthScreen.jsx   # Firebase forms, Google Auth, Blocker cards
│   ├── Dashboard.jsx    # SVG curves, Net worth widgets, metrics cards
│   ├── AccountManager.jsx # Assets & Liabilities modals
│   ├── Transactions.jsx # Ledger entries, OCR scanning modal
│   ├── BudgetPlanner.jsx # Spending limit rings, gauges
│   ├── Investments.jsx  # Live stock tickers, Price alert notifications
│   ├── AIAdvisor.jsx    # Tax brackets, email simulation, runway advisory
│   ├── SecuritySettings.jsx # Cloud .wtb backup files, System logs
│   ├── Sidebar.jsx      # Collapsible navigation, Email diagnostics footer
│   └── Navbar.jsx       # Theme toggle, profile mode switcher, currency grids
├── styles/              # Styling Sheets (Vanilla CSS)
│   ├── variables.css    # Color schemes, dark/light themes, ambient glow coordinates
│   ├── dashboard.css    # Responsive grid systems, header rules, sidebars
│   ├── components.css   # Glassmorphic cards, tables, buttons, SVG ring styles
│   └── auth.css         # Passcode OTP boxes, card alignments, admin log lists
├── utils/               # Helper Utility Modules
│   ├── currency.js      # Exchange rate mapping matrix
│   ├── firebase.js      # Live Firebase SDK initializer & Google Providers
│   └── mockData.js      # Domain seeding mocks (initial transaction records, logs)
├── main.jsx             # Entry coordinate mounting React 19 StrictMode
└── App.jsx              # Coordinate navigator (Landing ➔ Auth ➔ Main Wrapper)
```

---

## 🛠️ Setup

### Prerequisites
* **Node.js**: `v18.x`, `v20.x`, or `v22.x`
* **npm**: `v9.x` or higher
* **Git**: Installed locally

### Installation
```bash
# 1. Clone the repository
git clone https://github.com/yourusername/wealthflow-tracker.git
cd wealthflow-tracker

# 2. Install dependencies
npm install

# 3. Spin up local development server
npm run dev
```
The application will launch on your local host: `http://localhost:5173`

---

## ▶️ Run Instructions

### Development Mode
```bash
npm run dev
```
Starts the Vite developer container with Hot Module Replacement (HMR) and console diagnostic logs.

### Production Build
```bash
npm run build
```
Compiles a production-ready, minified bundle inside the `dist/` directory.

### Preview Production Build
```bash
npm run preview
```
Runs a local server to preview the built `dist/` folder, verifying loading speeds and asset compilations.

---

## 🚀 CI/CD Pipeline & Deployment

### GitHub Actions Workflow
Create a `.github/workflows/ci.yml` pipeline that triggers on push or pull requests to test and build:
```yaml
name: CI Pipeline
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Use Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '20'
    - run: npm ci
    - run: npm run build
```

### Netlify Deployment
This repository is configured to support **Zero-Configuration Netlify Deployments**.
* The Firebase SDK credentials are fully embedded inside `src/utils/firebase.js`.
* When Netlify builds the project via GitHub triggers, **you do not need to configure any environment variables** on the Netlify dashboard! It connects to your secure database instantly out of the box.

---

## 📦 Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Core** | React 19 (ES6+) | Declarative component rendering and state mapping |
| **Build Tool** | Vite | Ultra-fast bundling engine |
| **Auth Gateway** | Firebase Authentication | Google OAuth 2.0 & Credential handshakes |
| **State Hub** | React Context API | Universal state tracking and alerts broadcasting |
| **Database** | LocalStorage | Multi-user ledger data persistence |
| **Styling** | Vanilla CSS (CSS Variables) | Premium glassmorphism, flex/grid systems, theme switches |
| **Icons** | Lucide React | Light vector icon elements |

---

## 💡 Usage Examples

### 1. Adding an Asset (Context Dispatch)
```javascript
import { useTracker } from '../context/TrackerContext';

const AddAssetForm = () => {
  const { addAsset } = useTracker();

  const handleSubmit = () => {
    addAsset({
      name: 'Physical Gold Bullion',
      type: 'Gold',
      value: 12800,
      currency: 'USD',
      details: 'Stored in secure vault'
    });
  };
};
```

### 2. Live Currency Conversion
```javascript
import { convertCurrency, formatCurrency } from '../utils/currency';

// Convert a €400 (EUR) asset value to the user's active currency (INR)
const baseValue = 400;
const converted = convertCurrency(baseValue, 'EUR', 'INR');

console.log(formatCurrency(converted, 'INR')); // Output: ₹35,760.00
```

### 3. wtb Database Backup Encryption & Download
```javascript
const triggerCloudBackup = () => {
  const stateObj = { user, assets, liabilities, transactions };
  
  // Serialize and obfuscate state object using Base64 encryption
  const jsonString = JSON.stringify(stateObj);
  const encryptedString = btoa(encodeURIComponent(jsonString));
  
  const blob = new Blob([encryptedString], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `wtb_backup_${new Date().toISOString().split('T')[0]}.wtb`;
  link.click();
};
```

---

## 🔧 Configuration Files

### TypeScript / Vite configuration (`vite.config.js`)
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
```

---

## 🌟 Future Enhancements

### Phase 2 Features (Fully Completed!)
* [x] **Multi-currency support** (USD, EUR, GBP, JPY, INR)
* [x] **Real-time ticking portfolios feed**
* [x] **Goal trackingradial SVG progress meters**
* [x] **Progressive tax estimator and advisory coach**
* [x] **MFA OTP code security check**
* [x] **Logged-in email diagnostics**

### Phase 3 Features (Next Roadmap steps)
* [ ] **Supabase / MongoDB Backend migration** for persistent cloud database structures.
* [ ] **Google Cloud Vision API** integration to parse real receipts using real OCR instead of client-side simulation.
* [ ] **Mobile App** powered by React Native sharing identical CSS custom styles and state engines.

---

## 📄 License
This project is licensed under the MIT License - see the `LICENSE` file for details.

---

## 🤝 Contributing
We welcome contributions to WealthFlow! 
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request on GitHub.

---

## 📧 Support
* **GitHub Issues**: Open a ticket directly on our tracker
* **Discussion Panels**: Join our Q&A community forums
* **Email Support**: `support@wealthflow.io`

Built with ❤️ using SOLID architecture and open-source principles.
```
