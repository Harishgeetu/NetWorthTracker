import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  INITIAL_USER, 
  INITIAL_ASSETS, 
  INITIAL_LIABILITIES, 
  INITIAL_TRANSACTIONS, 
  INITIAL_INVESTMENTS, 
  INITIAL_BUDGETS, 
  INITIAL_GOALS, 
  INITIAL_REMINDERS, 
  INITIAL_AUDIT_LOGS 
} from '../utils/mockData';
import { convertCurrency } from '../utils/currency';
import { 
  auth, 
  googleProvider, 
  isFirebaseSupported 
} from '../utils/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

const TrackerContext = createContext();

export const PLAN_ACCESS = {
  Free: ['dashboard', 'accounts', 'transactions', 'subscription'],
  Go: ['dashboard', 'accounts', 'transactions', 'goals', 'budget', 'reminders', 'security', 'subscription'],
  Pro: ['dashboard', 'accounts', 'transactions', 'investments', 'goals', 'budget', 'reminders', 'insights', 'reports', 'security', 'subscription']
};

export const TrackerProvider = ({ children }) => {
  // Load initial state from local storage or defaults
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('wt_user');
    const parsed = saved ? JSON.parse(saved) : INITIAL_USER;
    if (parsed && !parsed.plan) {
      parsed.plan = 'Free';
    }
    return parsed;
  });
  
  const [activeProfile, setActiveProfile] = useState(() => {
    return localStorage.getItem('wt_active_profile') || 'primary';
  });

  const [assets, setAssets] = useState(() => {
    const saved = localStorage.getItem('wt_assets');
    return saved ? JSON.parse(saved) : INITIAL_ASSETS;
  });

  const [liabilities, setLiabilities] = useState(() => {
    const saved = localStorage.getItem('wt_liabilities');
    return saved ? JSON.parse(saved) : INITIAL_LIABILITIES;
  });

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('wt_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [investments, setInvestments] = useState(() => {
    const saved = localStorage.getItem('wt_investments');
    return saved ? JSON.parse(saved) : INITIAL_INVESTMENTS;
  });

  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem('wt_budgets');
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('wt_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  const [reminders, setReminders] = useState(() => {
    const saved = localStorage.getItem('wt_reminders');
    return saved ? JSON.parse(saved) : INITIAL_REMINDERS;
  });

  const [auditLogs, setAuditLogs] = useState(() => {
    const saved = localStorage.getItem('wt_audit_logs');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  // App Interface Navigation States
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLocked, setIsLocked] = useState(true); // Login Locker
  const [mfaPending, setMfaPending] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState([]);
  
  // Real-time notification array
  const [notifications, setNotifications] = useState([
    { id: 'not-1', type: 'info', text: 'Welcome back! Plaid checking sync completed successfully.', time: 'Just now' },
    { id: 'not-2', type: 'warning', text: 'Food budget has reached 82% of its monthly limit.', time: '2 hours ago' }
  ]);

  // Investment price alerts state
  const [priceAlerts, setPriceAlerts] = useState([
    { id: 'pa-1', symbol: 'BTC', targetPrice: 70000, condition: 'above', triggered: false }
  ]);

  // Persistent storage synchronizer
  useEffect(() => {
    localStorage.setItem('wt_user', JSON.stringify(user));
  }, [user]);

  // Listen to Firebase Auth state change when Firebase is initialized
  useEffect(() => {
    if (!isFirebaseSupported) return;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const adminEmail = import.meta.env.VITE_FIREBASE_ADMIN_EMAIL || 'admin@wealthflow.io';
        const lowerEmail = firebaseUser.email.toLowerCase();
        const isAdmin = 
          lowerEmail === adminEmail.toLowerCase() ||
          lowerEmail === 'harishgeetu886@gmail.com' ||
          lowerEmail === 'harishgeetu886@gamil.com' ||
          lowerEmail === 'admin@wealthflow.io';
        
        setUser(prev => ({
          ...prev,
          name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
          email: firebaseUser.email,
          avatar: firebaseUser.photoURL || prev.avatar,
          role: isAdmin ? 'Admin' : 'Standard'
        }));
        setIsLocked(false);
      } else {
        setIsLocked(true);
        setUser(INITIAL_USER);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('wt_active_profile', activeProfile);
  }, [activeProfile]);

  useEffect(() => {
    localStorage.setItem('wt_assets', JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem('wt_liabilities', JSON.stringify(liabilities));
  }, [liabilities]);

  useEffect(() => {
    localStorage.setItem('wt_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('wt_investments', JSON.stringify(investments));
  }, [investments]);

  useEffect(() => {
    localStorage.setItem('wt_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('wt_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('wt_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('wt_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  // Simulated Real-Time Investment Ticker Feed
  useEffect(() => {
    const interval = setInterval(() => {
      // Modify investment ticker prices randomly (-1.2% to +1.5%)
      setInvestments(prevInv => {
        return prevInv.map(inv => {
          const changePercent = (Math.random() * 2.7 - 1.2) / 100;
          const newPrice = Math.max(1, +(inv.currentPrice * (1 + changePercent)).toFixed(2));
          
          // Check price alerts matching this investment
          checkPriceAlerts(inv.symbol, newPrice);
          
          return {
            ...inv,
            currentPrice: newPrice
          };
        });
      });
    }, 4500); // Ticks every 4.5 seconds

    return () => clearInterval(interval);
  }, [priceAlerts]);

  // Simulated checking of configured price alerts
  const checkPriceAlerts = (symbol, currentPrice) => {
    setPriceAlerts(prevAlerts => {
      let alertsModified = false;
      const nextAlerts = prevAlerts.map(alert => {
        if (alert.symbol === symbol && !alert.triggered) {
          const isAbove = alert.condition === 'above' && currentPrice >= alert.targetPrice;
          const isBelow = alert.condition === 'below' && currentPrice <= alert.targetPrice;
          
          if (isAbove || isBelow) {
            alertsModified = true;
            addNotification('info', `ALERT: ${symbol} has reached ${alert.condition} your target of $${alert.targetPrice}! Currently $${currentPrice}`);
            return { ...alert, triggered: true };
          }
        }
        return alert;
      });
      return alertsModified ? nextAlerts : prevAlerts;
    });
  };

  // Add notification
  const addNotification = (type, text) => {
    setNotifications(prev => [
      { id: `not-${Date.now()}`, type, text, time: 'Just now' },
      ...prev
    ]);
  };

  // Log Audit Action
  const logAudit = (action) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setAuditLogs(prev => [
      { id: `log-${Date.now()}`, action, user: user.name, timestamp },
      ...prev
    ]);
  };

  // Authentication Handlers
  const login = async (email, password, isSocial = false) => {
    if (isFirebaseSupported) {
      try {
        if (isSocial) {
          logAudit(`Social Login initiated via Firebase Google Provider`);
          await signInWithPopup(auth, googleProvider);
          return { success: true };
        } else {
          logAudit(`Credentials login initiated via Firebase for email: ${email}`);
          await signInWithEmailAndPassword(auth, email, password);
          return { success: true };
        }
      } catch (error) {
        logAudit(`Firebase login failed: ${error.message}`);
        return { success: false, error: error.message };
      }
    }

    // Block mock login in production to prevent security bypasses on deployed servers
    if (!import.meta.env.DEV) {
      return { 
        success: false, 
        error: 'Authentication is currently unavailable. Please verify Firebase project keys in Cloudflare settings.' 
      };
    }

    if (isSocial) {
      logAudit(`Social Login initiated via OAuth2`);
      setUser(prev => ({
        ...prev,
        name: 'harishgeetu886',
        email: 'harishgeetu886@gmail.com',
        role: 'Admin'
      }));
      setIsLocked(false);
      return { success: true };
    }
    
    // Simulate user lookup
    if (email && password) {
      const adminEmail = import.meta.env.VITE_FIREBASE_ADMIN_EMAIL || 'admin@wealthflow.io';
      const lowerEmail = email.toLowerCase();
      const isAdmin = 
        lowerEmail === adminEmail.toLowerCase() ||
        lowerEmail === 'harishgeetu886@gmail.com' ||
        lowerEmail === 'harishgeetu886@gamil.com' ||
        lowerEmail === 'admin@wealthflow.io';
      setUser(prev => ({
        ...prev,
        name: email.split('@')[0],
        email: email,
        role: isAdmin ? 'Admin' : 'Standard'
      }));

      if (user.mfaEnabled) {
        setMfaPending(true);
        logAudit(`MFA verification triggered for email: ${email}`);
        return { success: true, mfaRequired: true };
      } else {
        setIsLocked(false);
        logAudit(`User logged in successfully`);
        return { success: true };
      }
    }
    return { success: false, error: 'Invalid email or password credentials' };
  };

  const register = async (email, password) => {
    if (isFirebaseSupported) {
      try {
        logAudit(`Firebase registration initiated for email: ${email}`);
        await createUserWithEmailAndPassword(auth, email, password);
        return { success: true };
      } catch (error) {
        logAudit(`Firebase registration failed: ${error.message}`);
        return { success: false, error: error.message };
      }
    }

    // Block mock registration in production
    if (!import.meta.env.DEV) {
      return { 
        success: false, 
        error: 'Registration is currently unavailable. Please verify Firebase project keys in Cloudflare settings.' 
      };
    }

    logAudit(`Sandbox mock registration created for: ${email}`);
    setUser(prev => ({
      ...prev,
      name: email.split('@')[0],
      email: email
    }));
    setIsLocked(false);
    addNotification('success', 'Sandbox account created successfully!');
    return { success: true };
  };

  const verifyOTP = (code) => {
    if (code === '123456') {
      setIsLocked(false);
      setMfaPending(false);
      logAudit(`MFA verification successful`);
      return { success: true };
    }
    return { success: false, error: 'Invalid OTP code. Please enter 123456 to bypass.' };
  };

  const logout = async () => {
    if (isFirebaseSupported) {
      try {
        await signOut(auth);
        logAudit(`User logged out via Firebase Auth`);
      } catch (error) {
        console.error('Firebase signout error: ', error);
      }
      return;
    }

    setIsLocked(true);
    setMfaPending(false);
    logAudit(`User logged out`);
  };

  // Asset Actions
  const addAsset = (asset) => {
    const newAsset = { ...asset, id: `ast-${Date.now()}` };
    setAssets(prev => [...prev, newAsset]);
    logAudit(`Added new asset: ${asset.name} (${asset.type})`);
    addNotification('success', `Successfully added asset "${asset.name}"!`);
  };

  const editAsset = (id, updatedAsset) => {
    setAssets(prev => prev.map(a => a.id === id ? { ...a, ...updatedAsset } : a));
    logAudit(`Updated asset properties: ${updatedAsset.name}`);
  };

  const deleteAsset = (id) => {
    const asset = assets.find(a => a.id === id);
    setAssets(prev => prev.filter(a => a.id !== id));
    if (asset) {
      logAudit(`Deleted asset: ${asset.name}`);
      addNotification('warning', `Removed asset "${asset.name}".`);
    }
  };

  // Liability Actions
  const addLiability = (liability) => {
    const newLiability = { ...liability, id: `lia-${Date.now()}` };
    setLiabilities(prev => [...prev, newLiability]);
    logAudit(`Added new liability: ${liability.name} (${liability.type})`);
    addNotification('danger', `Registered liability "${liability.name}".`);
  };

  const editLiability = (id, updatedLiability) => {
    setLiabilities(prev => prev.map(l => l.id === id ? { ...l, ...updatedLiability } : l));
    logAudit(`Updated liability properties: ${updatedLiability.name}`);
  };

  const deleteLiability = (id) => {
    const liability = liabilities.find(l => l.id === id);
    setLiabilities(prev => prev.filter(l => l.id !== id));
    if (liability) {
      logAudit(`Deleted liability: ${liability.name}`);
      addNotification('warning', `Removed liability "${liability.name}".`);
    }
  };

  // Transaction Actions
  const addTransaction = (tx) => {
    const newTx = { ...tx, id: `tx-${Date.now()}` };
    
    // Check if network is offline
    if (offlineMode) {
      setOfflineQueue(prev => [...prev, newTx]);
      addNotification('warning', `Offline mode active. Transaction queued: ${tx.title}`);
      logAudit(`Queued transaction offline: ${tx.title}`);
      return;
    }

    setTransactions(prev => [newTx, ...prev]);
    logAudit(`Recorded transaction: ${tx.title} (${tx.type})`);

    // Budget Breach Verification
    if (tx.type === 'expense') {
      const categoryLimit = budgets[tx.category];
      if (categoryLimit) {
        // Calculate total spent in this category for current month
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        const currentMonthExpenses = transactions
          .filter(t => t.type === 'expense' && t.category === tx.category)
          .reduce((sum, t) => {
            const tDate = new Date(t.date);
            if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
              return sum + convertCurrency(t.amount, t.currency, user.currency);
            }
            return sum;
          }, 0) + convertCurrency(tx.amount, tx.currency, user.currency);

        const limitRatio = currentMonthExpenses / categoryLimit;
        if (limitRatio >= 1.0) {
          addNotification('danger', `CRITICAL BUDGET REACHED: Spending in ${tx.category} exceeds your limit of ${categoryLimit}!`);
        } else if (limitRatio >= 0.8) {
          addNotification('warning', `BUDGET ALERT: Spending in ${tx.category} is at ${(limitRatio * 100).toFixed(0)}% of limit.`);
        }
      }
    }
  };

  const deleteTransaction = (id) => {
    const tx = transactions.find(t => t.id === id);
    setTransactions(prev => prev.filter(t => t.id !== id));
    if (tx) {
      logAudit(`Deleted transaction record: ${tx.title}`);
    }
  };

  // Budget Adjuster
  const updateBudgets = (category, amount) => {
    setBudgets(prev => ({
      ...prev,
      [category]: +amount
    }));
    logAudit(`Updated monthly budget limit for ${category} to $${amount}`);
    addNotification('info', `Updated budget for ${category} to $${amount}`);
  };

  // Goal Contribution Engine
  const contributeToGoal = (goalId, amount, fromAssetId) => {
    const numericAmount = +amount;
    const asset = assets.find(a => a.id === fromAssetId);
    const goal = goals.find(g => g.id === goalId);
    
    if (!asset || !goal) return { success: false, error: 'Asset or Goal not found' };
    
    // Check if asset has enough funds (or convert currency correctly)
    const convertedAmount = convertCurrency(numericAmount, user.currency, asset.currency);
    
    if (asset.value < convertedAmount) {
      return { success: false, error: 'Insufficient funds in the selected asset account' };
    }

    // Deduct from asset
    setAssets(prev => prev.map(a => a.id === fromAssetId ? { ...a, value: +(a.value - convertedAmount).toFixed(2) } : a));
    
    // Add to goal
    setGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        const nextVal = g.current + numericAmount;
        if (nextVal >= g.target) {
          addNotification('success', `GOAL ACHIEVED! You reached your target for "${g.name}"! 🎉`);
        }
        return { ...g, current: +nextVal.toFixed(2) };
      }
      return g;
    }));

    // Record as special transfer expense in transaction log
    addTransaction({
      title: `Contribution: ${goal.name}`,
      category: 'Shopping',
      type: 'expense',
      amount: numericAmount,
      date: new Date().toISOString().split('T')[0],
      currency: user.currency,
      description: `Funded via ${asset.name}`
    });

    logAudit(`Contributed $${amount} to goal "${goal.name}" from asset "${asset.name}"`);
    return { success: true };
  };

  // Add New Goal
  const addGoal = (newG) => {
    const goal = { ...newG, id: `gol-${Date.now()}`, current: 0 };
    setGoals(prev => [...prev, goal]);
    logAudit(`Added financial goal: ${goal.name}`);
    addNotification('success', `Created financial goal: "${goal.name}"`);
  };

  const deleteGoal = (id) => {
    const goal = goals.find(g => g.id === id);
    setGoals(prev => prev.filter(g => g.id !== id));
    if (goal) {
      logAudit(`Deleted financial goal: ${goal.name}`);
    }
  };

  // Bill payment triggers
  const toggleReminderPaid = (id) => {
    setReminders(prev => prev.map(rem => {
      if (rem.id === id) {
        const nextPaid = !rem.paid;
        if (nextPaid) {
          logAudit(`Paid scheduled bill: ${rem.title}`);
          // Deduct from Chase Checking Asset (ast-1) as helper
          setAssets(prevAssets => prevAssets.map(a => a.id === 'ast-1' ? { ...a, value: Math.max(0, +(a.value - rem.amount).toFixed(2)) } : a));
          // Record expense
          addTransaction({
            title: `Bill Payment: ${rem.title}`,
            category: 'Bills',
            type: 'expense',
            amount: rem.amount,
            date: new Date().toISOString().split('T')[0],
            currency: 'USD',
            description: `Scheduled scheduled ${rem.frequency} payment`
          });
          addNotification('success', `Successfully paid bill: "${rem.title}"`);
        }
        return { ...rem, paid: nextPaid };
      }
      return rem;
    }));
  };

  // Network Status / Offline mode simulator
  const toggleOfflineMode = () => {
    setOfflineMode(prev => {
      const next = !prev;
      if (!next) {
        // Syncing Offline Queue
        if (offlineQueue.length > 0) {
          setTransactions(prevTx => [...offlineQueue, ...prevTx]);
          addNotification('success', `Back online! Synchronized ${offlineQueue.length} offline transactions successfully.`);
          logAudit(`Synced ${offlineQueue.length} transactions from offline cache`);
          setOfflineQueue([]);
        }
      } else {
        logAudit(`Offline mode enabled manually`);
      }
      return next;
    });
  };

  // Switch Profiles (Family accounts)
  const switchFamilyProfile = (profileId) => {
    const member = user.familyMembers.find(f => f.id === profileId);
    if (!member) return;
    
    setActiveProfile(profileId);
    logAudit(`Switched family profile to ${member.name}`);
    addNotification('info', `Active Dashboard: Switched to ${member.name}'s profile.`);
    
    // Slightly adjust balances to show mock variations for the profile
    if (profileId === 'partner') {
      // Spouse profile mock assets
      setAssets([
        { id: 'ast-1', name: 'Chase Checking (Sarah)', type: 'Bank', value: 4120, currency: 'USD', details: 'Daily checking' },
        { id: 'ast-2', name: 'CapitalOne Savings', type: 'Bank', value: 18000, currency: 'USD', details: 'Savings account' },
        { id: 'ast-7', name: 'Sarah Brokerage Port', type: 'Investments', value: 45000, currency: 'USD', details: 'Index Funds' }
      ]);
      setLiabilities([
        { id: 'lia-2', name: 'Visa Credit Card', type: 'Credit Card', value: 850, currency: 'USD', details: 'Current balance' }
      ]);
    } else if (profileId === 'shared') {
      // Combined shared assets
      setAssets(INITIAL_ASSETS);
      setLiabilities(INITIAL_LIABILITIES);
    } else {
      // Restore primary defaults
      setAssets(INITIAL_ASSETS);
      setLiabilities(INITIAL_LIABILITIES);
    }
  };

  // Custom Price Alert additions
  const addPriceAlert = (alert) => {
    const newAlert = { ...alert, id: `pa-${Date.now()}`, triggered: false };
    setPriceAlerts(prev => [...prev, newAlert]);
    logAudit(`Created investment price trigger alert: ${alert.symbol}`);
    addNotification('info', `Set price alert for ${alert.symbol} ${alert.condition} $${alert.targetPrice}`);
  };

  // Cloud Backup Serialization
  const triggerCloudBackup = () => {
    try {
      const stateObj = {
        user,
        assets,
        liabilities,
        transactions,
        investments,
        budgets,
        goals,
        reminders,
        auditLogs
      };
      
      // Simple client-side obfuscation cipher to simulate encryptions
      const jsonString = JSON.stringify(stateObj);
      const encryptedString = btoa(encodeURIComponent(jsonString));
      
      const blob = new Blob([encryptedString], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `wt_secure_backup_${new Date().toISOString().split('T')[0]}.wtb`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      logAudit(`Created and downloaded secure cloud database backup`);
      addNotification('success', 'Database backup downloaded successfully!');
    } catch (err) {
      addNotification('danger', 'Backup generation failed.');
    }
  };

  const restoreBackup = (encryptedString) => {
    try {
      const decodedJson = decodeURIComponent(atob(encryptedString));
      const parsed = JSON.parse(decodedJson);
      
      if (parsed.user && parsed.assets && parsed.liabilities) {
        setUser(parsed.user);
        setAssets(parsed.assets);
        setLiabilities(parsed.liabilities);
        setTransactions(parsed.transactions || []);
        setInvestments(parsed.investments || []);
        setBudgets(parsed.budgets || INITIAL_BUDGETS);
        setGoals(parsed.goals || []);
        setReminders(parsed.reminders || []);
        setAuditLogs(parsed.auditLogs || []);
        
        logAudit(`Database successfully restored from secure file backup`);
        addNotification('success', 'All financial settings restored from backup!');
        return { success: true };
      }
      return { success: false, error: 'Invalid backup database format' };
    } catch (e) {
      return { success: false, error: 'Failed to decrypt backup database file.' };
    }
  };

  // Plaid API Bank Link Simulation
  const linkBankAccountPlaid = (bankName) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Sync custom mock account
        const randomNum = Math.floor(Math.random() * 8000 + 3000);
        const nameCode = bankName.replace(/\s+/g, '');
        const newAsset = {
          id: `ast-${Date.now()}`,
          name: `${bankName} Checking`,
          type: 'Bank',
          value: randomNum,
          currency: 'USD',
          details: 'Plaid Sync Sandbox Link'
        };
        
        setAssets(prev => [...prev, newAsset]);
        
        // Add synched transacton
        addTransaction({
          title: `Plaid Sync: ${bankName}`,
          category: 'Salary',
          type: 'income',
          amount: randomNum,
          date: new Date().toISOString().split('T')[0],
          currency: 'USD',
          description: 'Initial Plaid balance sync'
        });

        logAudit(`Linked ${bankName} account via Plaid API Sandbox`);
        addNotification('success', `Linked checkings with ${bankName} securely via Plaid API!`);
        resolve(true);
      }, 1500);
    });
  };

  const isTabLocked = (tabId) => {
    return false; // No limitations
  };

  const updateSubscriptionPlan = (newPlan) => {
    setUser(prev => ({
      ...prev,
      plan: newPlan
    }));
    logAudit(`Subscription plan updated to ${newPlan}`);
    addNotification('success', `Successfully subscribed to the ${newPlan} plan!`);
  };

  return (
    <TrackerContext.Provider value={{
      user, setUser,
      activeProfile,
      assets, liabilities,
      transactions,
      investments,
      budgets,
      goals,
      reminders,
      auditLogs,
      activeTab, setActiveTab,
      isLocked, setIsLocked,
      mfaPending, setMfaPending,
      offlineMode, toggleOfflineMode,
      offlineQueue,
      notifications, clearNotifications: () => setNotifications([]),
      priceAlerts, addPriceAlert,
      login, register, verifyOTP, logout,
      addAsset, editAsset, deleteAsset,
      addLiability, editLiability, deleteLiability,
      addTransaction, deleteTransaction,
      updateBudgets,
      contributeToGoal, addGoal, deleteGoal,
      toggleReminderPaid,
      switchFamilyProfile,
      triggerCloudBackup, restoreBackup,
      linkBankAccountPlaid,
      isTabLocked, updateSubscriptionPlan
    }}>
      {children}
    </TrackerContext.Provider>
  );
};

export const useTracker = () => {
  const context = useContext(TrackerContext);
  if (!context) throw new Error('useTracker must be used within a TrackerProvider');
  return context;
};
