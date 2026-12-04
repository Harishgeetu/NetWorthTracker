import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authApi,
  userApi,
  financeApi,
  getStoredToken,
  setStoredAuthSession,
  clearStoredAuthSession,
} from '../services/api';
import { convertCurrency } from '../utils/currency';

const TrackerContext = createContext();

export const PLAN_ACCESS = {
  Free: ['dashboard', 'accounts', 'transactions', 'profile', 'subscription'],
  Go: ['dashboard', 'accounts', 'transactions', 'goals', 'budget', 'reminders', 'security', 'profile', 'subscription'],
  Pro: ['dashboard', 'accounts', 'transactions', 'investments', 'goals', 'budget', 'reminders', 'insights', 'reports', 'security', 'profile', 'subscription'],
};

const EMPTY_USER = {
  id: '',
  name: 'Guest',
  email: '',
  avatar: '',
  phone: '',
  bio: '',
  country: '',
  occupation: '',
  currency: 'USD',
  mfaEnabled: false,
  role: 'Standard',
  plan: 'Free',
  isDemoAccount: false,
  familyMembers: [
    { id: 'primary', name: 'Primary', avatar: '', type: 'Primary' },
    { id: 'partner', name: 'Partner', avatar: '', type: 'Partner' },
    { id: 'shared', name: 'Shared Dashboard', avatar: '', type: 'Shared' },
  ],
};

const DEFAULT_BUDGETS = {
  Food: 600,
  Bills: 400,
  Shopping: 500,
  Travel: 300,
  Entertainment: 250,
  'Rent/Mortgage': 2000,
};

export const TrackerProvider = ({ children }) => {
  const [user, setUserState] = useState(EMPTY_USER);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [dataLoading, setDataLoading] = useState(false);
  const [backendError, setBackendError] = useState('');

  const [activeProfile, setActiveProfile] = useState('primary');
  const [assets, setAssets] = useState([]);
  const [liabilities, setLiabilities] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [budgets, setBudgets] = useState(DEFAULT_BUDGETS);
  const [goals, setGoals] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [priceAlerts, setPriceAlerts] = useState([]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLocked, setIsLocked] = useState(true);
  const [mfaPending, setMfaPending] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((type, text) => {
    setNotifications((prev) => [
      { id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, type, text, time: 'Just now' },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const resetLocalSessionState = useCallback(() => {
    setUserState(EMPTY_USER);
    setAssets([]);
    setLiabilities([]);
    setTransactions([]);
    setInvestments([]);
    setPriceAlerts([]);
    setBudgets(DEFAULT_BUDGETS);
    setGoals([]);
    setReminders([]);
    setAuditLogs([]);
    setIsLocked(true);
    setMfaPending(false);
    clearStoredAuthSession();
  }, []);

  const loadDashboardFromBackend = useCallback(async () => {
    setDataLoading(true);
    try {
      const res = await financeApi.getDashboardData();
      const d = res.data || {};
      setAssets(d.assets || []);
      setLiabilities(d.liabilities || []);
      setTransactions(d.transactions || []);
      setInvestments(d.investments || []);
      setPriceAlerts(d.priceAlerts || []);
      setBudgets(d.budgets || DEFAULT_BUDGETS);
      setGoals(d.goals || []);
      setReminders(d.reminders || []);
      setAuditLogs(d.auditLogs || []);
      setBackendError('');
    } catch (err) {
      console.error('Failed to load dashboard data from MongoDB:', err);
      setBackendError(err.message);
      if (err.status === 401) {
        resetLocalSessionState();
      } else {
        addNotification('danger', `Database sync error: ${err.message}`);
      }
    } finally {
      setDataLoading(false);
    }
  }, [addNotification, resetLocalSessionState]);

  // Restore persisted JWT session from MongoDB on page refresh
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    let active = true;
    (async () => {
      try {
        const res = await authApi.me();
        if (!active) return;
        if (res.user) {
          setUserState(res.user);
          setIsLocked(false);
          setBackendError('');
          await loadDashboardFromBackend();
        } else {
          resetLocalSessionState();
        }
      } catch (err) {
        if (!active) return;
        console.warn('Stored session invalid or expired:', err.message);
        resetLocalSessionState();
      } finally {
        if (active) setAuthLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [loadDashboardFromBackend, resetLocalSessionState]);

  // Periodic active-user heartbeat (every 60s when logged in)
  useEffect(() => {
    if (isLocked || !getStoredToken()) return;

    const sendHeartbeat = () => {
      if (document.visibilityState === 'visible') {
        authApi.heartbeat().catch((err) => {
          if (err.status === 401) {
            resetLocalSessionState();
          }
        });
      }
    };

    const interval = setInterval(sendHeartbeat, 60000);
    window.addEventListener('focus', sendHeartbeat);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', sendHeartbeat);
    };
  }, [isLocked, resetLocalSessionState]);

  const checkPriceAlerts = useCallback(
    (symbol, currentPrice) => {
      setPriceAlerts((prevAlerts) => {
        let modified = false;
        const nextAlerts = prevAlerts.map((alert) => {
          if (alert.symbol === symbol && !alert.triggered) {
            const isAbove = alert.condition === 'above' && currentPrice >= alert.targetPrice;
            const isBelow = alert.condition === 'below' && currentPrice <= alert.targetPrice;
            if (isAbove || isBelow) {
              modified = true;
              addNotification(
                'info',
                `ALERT: ${symbol} has reached ${alert.condition} your target of $${alert.targetPrice}! Currently $${currentPrice}`
              );
              return { ...alert, triggered: true };
            }
          }
          return alert;
        });
        return modified ? nextAlerts : prevAlerts;
      });
    },
    [addNotification]
  );

  useEffect(() => {
    if (isLocked || investments.length === 0) return;
    const interval = setInterval(() => {
      setInvestments((prevInv) =>
        prevInv.map((inv) => {
          const changePercent = (Math.random() * 2.7 - 1.2) / 100;
          const newPrice = Math.max(1, +(inv.currentPrice * (1 + changePercent)).toFixed(2));
          checkPriceAlerts(inv.symbol, newPrice);
          return { ...inv, currentPrice: newPrice };
        })
      );
    }, 6000);
    return () => clearInterval(interval);
  }, [isLocked, investments.length, checkPriceAlerts]);

  const setUser = useCallback(
    async (updater) => {
      const nextFields = typeof updater === 'function' ? updater(user) : updater;
      const payload = {};
      const allowed = ['name', 'avatar', 'phone', 'bio', 'country', 'occupation', 'currency', 'mfaEnabled', 'plan', 'familyMembers'];
      for (const k of allowed) {
        if (nextFields[k] !== undefined) {
          payload[k] = nextFields[k];
        }
      }

      setUserState((prev) => ({ ...prev, ...payload }));
      try {
        const res = await userApi.updateProfile(payload);
        if (res.user) {
          setUserState(res.user);
        }
        return { success: true, user: res.user };
      } catch (err) {
        addNotification('danger', `Failed to update profile: ${err.message}`);
        return { success: false, error: err.message };
      }
    },
    [user, addNotification]
  );

  const completeAuthSession = async (res) => {
    setStoredAuthSession(res.token, res.sessionId);
    setUserState(res.user);
    setIsLocked(false);
    setBackendError('');
    await loadDashboardFromBackend();
  };

  // Standard User Login (MongoDB + bcrypt + JWT)
  const login = async (email, password) => {
    try {
      const res = await authApi.login({ email: email.trim(), password });
      await completeAuthSession(res);
      addNotification('success', `Welcome back, ${res.user.name}!`);
      return { success: true, user: res.user };
    } catch (err) {
      return { success: false, error: err.message || 'Invalid email or password.' };
    }
  };

  // Separate Admin Login (requires Admin role in MongoDB)
  const adminLogin = async (email, password) => {
    try {
      const res = await authApi.adminLogin({ email: email.trim(), password });
      await completeAuthSession(res);
      addNotification('success', `Administrator signed in: ${res.user.email}`);
      return { success: true, user: res.user };
    } catch (err) {
      return { success: false, error: err.message || 'Administrator authentication failed.' };
    }
  };

  // User Registration (MongoDB + bcrypt + JWT)
  const register = async (email, password, extra = {}) => {
    try {
      const res = await authApi.register({
        name: extra.name?.trim() || email.split('@')[0],
        email: email.trim(),
        password,
        currency: extra.currency || 'USD',
      });
      await completeAuthSession(res);
      addNotification('success', 'Account created and saved in MongoDB!');
      return { success: true, user: res.user };
    } catch (err) {
      return { success: false, error: err.message || 'Registration failed.' };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const res = await authApi.changePassword(currentPassword, newPassword);
      addNotification('success', 'Password updated successfully.');
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const requestPasswordReset = async (email) => {
    try {
      const res = await authApi.forgotPassword(email);
      return { success: true, message: res.message, devResetToken: res.devResetToken };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const completePasswordReset = async (token, newPassword) => {
    try {
      const res = await authApi.resetPassword(token, newPassword);
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const verifyOTP = (code) => {
    if (code && code.length === 6) {
      setIsLocked(false);
      setMfaPending(false);
      return { success: true };
    }
    return { success: false, error: 'Invalid OTP code.' };
  };

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await authApi.logout().catch((err) => {
          console.warn('Backend logout call warning:', err.message);
        });
      }
    } finally {
      resetLocalSessionState();
    }
  };

  // Financial CRUD
  const addAsset = async (asset) => {
    try {
      const res = await financeApi.createAsset({ ...asset, profileId: activeProfile });
      setAssets((prev) => [res.asset, ...prev]);
      addNotification('success', `Successfully added asset "${res.asset.name}"!`);
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const editAsset = async (id, updatedAsset) => {
    try {
      const res = await financeApi.updateAsset(id, updatedAsset);
      setAssets((prev) => prev.map((a) => (a.id === id ? res.asset : a)));
      addNotification('info', `Updated asset "${res.asset.name}".`);
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const deleteAsset = async (id) => {
    try {
      const target = assets.find((a) => a.id === id);
      await financeApi.deleteAsset(id);
      setAssets((prev) => prev.filter((a) => a.id !== id));
      if (target) addNotification('warning', `Removed asset "${target.name}".`);
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const addLiability = async (liability) => {
    try {
      const res = await financeApi.createLiability({ ...liability, profileId: activeProfile });
      setLiabilities((prev) => [res.liability, ...prev]);
      addNotification('danger', `Registered liability "${res.liability.name}".`);
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const editLiability = async (id, updatedLiability) => {
    try {
      const res = await financeApi.updateLiability(id, updatedLiability);
      setLiabilities((prev) => prev.map((l) => (l.id === id ? res.liability : l)));
      addNotification('info', `Updated liability "${res.liability.name}".`);
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const deleteLiability = async (id) => {
    try {
      const target = liabilities.find((l) => l.id === id);
      await financeApi.deleteLiability(id);
      setLiabilities((prev) => prev.filter((l) => l.id !== id));
      if (target) addNotification('warning', `Removed liability "${target.name}".`);
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const addTransaction = async (tx) => {
    if (offlineMode) {
      setOfflineQueue((prev) => [...prev, { ...tx, id: `offline-${Date.now()}` }]);
      addNotification('warning', `Offline mode active. Transaction queued: ${tx.title}`);
      return;
    }

    try {
      const res = await financeApi.createTransaction({ ...tx, profileId: activeProfile });
      const created = res.transaction;
      setTransactions((prev) => [created, ...prev]);

      if (created.type === 'expense') {
        const categoryLimit = budgets[created.category];
        if (categoryLimit) {
          const today = new Date();
          const currentMonth = today.getMonth();
          const currentYear = today.getFullYear();
          const currentMonthExpenses =
            transactions
              .filter((t) => t.type === 'expense' && t.category === created.category)
              .reduce((sum, t) => {
                const tDate = new Date(t.date);
                if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
                  return sum + convertCurrency(t.amount, t.currency, user.currency);
                }
                return sum;
              }, 0) + convertCurrency(created.amount, created.currency, user.currency);

          const limitRatio = currentMonthExpenses / categoryLimit;
          if (limitRatio >= 1.0) {
            addNotification(
              'danger',
              `CRITICAL BUDGET REACHED: Spending in ${created.category} exceeds your limit of ${categoryLimit}!`
            );
          } else if (limitRatio >= 0.8) {
            addNotification(
              'warning',
              `BUDGET ALERT: Spending in ${created.category} is at ${(limitRatio * 100).toFixed(0)}% of limit.`
            );
          }
        }
      }
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await financeApi.deleteTransaction(id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const updateBudgets = async (category, amount) => {
    try {
      await financeApi.upsertBudget(category, +amount, user.currency);
      setBudgets((prev) => ({ ...prev, [category]: +amount }));
      addNotification('info', `Updated budget for ${category} to ${amount}`);
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const addInvestment = async (investment) => {
    try {
      const res = await financeApi.createInvestment(investment);
      setInvestments((prev) => [res.investment, ...prev]);
      addNotification('success', `Added ${res.investment.symbol} to your portfolio!`);
      return { success: true };
    } catch (err) {
      addNotification('danger', err.message);
      return { success: false, error: err.message };
    }
  };

  const deleteInvestment = async (id) => {
    try {
      await financeApi.deleteInvestment(id);
      setInvestments((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const addPriceAlert = async (alert) => {
    try {
      const res = await financeApi.createPriceAlert(alert);
      setPriceAlerts((prev) => [res.priceAlert, ...prev]);
      addNotification(
        'info',
        `Set price alert for ${alert.symbol} ${alert.condition} $${alert.targetPrice}`
      );
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const addGoal = async (newG) => {
    try {
      const res = await financeApi.createGoal(newG);
      setGoals((prev) => [res.goal, ...prev]);
      addNotification('success', `Created financial goal: "${res.goal.name}"`);
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const deleteGoal = async (id) => {
    try {
      await financeApi.deleteGoal(id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const contributeToGoal = async (goalId, amount, fromAssetId) => {
    try {
      const res = await financeApi.contributeToGoal(goalId, +amount, fromAssetId);
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.goal : g)));
      setAssets((prev) => prev.map((a) => (a.id === fromAssetId ? res.asset : a)));
      if (res.transaction) {
        setTransactions((prev) => [res.transaction, ...prev]);
      }
      if (res.goal.current >= res.goal.target) {
        addNotification('success', `GOAL ACHIEVED! You reached your target for "${res.goal.name}"!`);
      } else {
        addNotification('success', `Contributed to "${res.goal.name}" successfully.`);
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const addReminder = async (rem) => {
    try {
      const res = await financeApi.createReminder(rem);
      setReminders((prev) => [...prev, res.reminder]);
      addNotification('success', `Added reminder: "${res.reminder.title}"`);
      return { success: true };
    } catch (err) {
      addNotification('danger', err.message);
      return { success: false, error: err.message };
    }
  };

  const toggleReminderPaid = async (id) => {
    try {
      const res = await financeApi.toggleReminderPaid(id);
      setReminders((prev) => prev.map((r) => (r.id === id ? res.reminder : r)));
      if (res.updatedAsset) {
        setAssets((prev) => prev.map((a) => (a.id === res.updatedAsset.id ? res.updatedAsset : a)));
      }
      if (res.transaction) {
        setTransactions((prev) => [res.transaction, ...prev]);
      }
      if (res.reminder.paid) {
        addNotification('success', `Successfully paid bill: "${res.reminder.title}"`);
      }
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const deleteReminder = async (id) => {
    try {
      await financeApi.deleteReminder(id);
      setReminders((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      addNotification('danger', err.message);
    }
  };

  const toggleOfflineMode = async () => {
    const next = !offlineMode;
    setOfflineMode(next);
    if (!next && offlineQueue.length > 0) {
      const synced = [];
      for (const tx of offlineQueue) {
        try {
          const res = await financeApi.createTransaction({ ...tx, profileId: activeProfile });
          synced.push(res.transaction);
        } catch (err) {
          addNotification('danger', `Failed syncing queued transaction "${tx.title}": ${err.message}`);
        }
      }
      if (synced.length > 0) {
        setTransactions((prev) => [...synced, ...prev]);
        addNotification('success', `Back online! Synchronized ${synced.length} transactions to MongoDB.`);
      }
      setOfflineQueue([]);
    }
  };

  const switchFamilyProfile = (profileId) => {
    const member = (user.familyMembers || []).find((f) => f.id === profileId);
    if (!member) return;
    setActiveProfile(profileId);
    addNotification('info', `Active Profile View: Switched to ${member.name}.`);
  };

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
        auditLogs,
      };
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
      URL.revokeObjectURL(url);
      addNotification('success', 'Database backup downloaded successfully!');
    } catch {
      addNotification('danger', 'Backup generation failed.');
    }
  };

  const restoreBackup = async (encryptedString) => {
    try {
      const decodedJson = decodeURIComponent(atob(encryptedString));
      const parsed = JSON.parse(decodedJson);
      if (parsed.assets && parsed.liabilities) {
        await financeApi.restoreData(parsed);
        await loadDashboardFromBackend();
        addNotification('success', 'All financial records restored to MongoDB!');
        return { success: true };
      }
      return { success: false, error: 'Invalid backup database format' };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to decrypt backup database file.' };
    }
  };

  const linkBankAccountPlaid = async (bankName) => {
    try {
      const res = await financeApi.linkPlaidBank(bankName);
      if (res.asset) setAssets((prev) => [res.asset, ...prev]);
      if (res.transaction) setTransactions((prev) => [res.transaction, ...prev]);
      addNotification('success', `Linked checking with ${bankName} and saved to MongoDB!`);
      return true;
    } catch (err) {
      addNotification('danger', err.message);
      return false;
    }
  };

  const isTabLocked = () => false;

  const updateSubscriptionPlan = async (newPlan) => {
    const res = await setUser({ plan: newPlan });
    if (res.success) {
      addNotification('success', `Successfully subscribed to the ${newPlan} plan!`);
    }
  };

  return (
    <TrackerContext.Provider
      value={{
        user,
        setUser,
        authLoading,
        dataLoading,
        backendError,
        reloadData: loadDashboardFromBackend,
        activeProfile,
        assets,
        liabilities,
        transactions,
        investments,
        budgets,
        goals,
        reminders,
        auditLogs,
        activeTab,
        setActiveTab,
        isLocked,
        setIsLocked,
        mfaPending,
        setMfaPending,
        offlineMode,
        toggleOfflineMode,
        offlineQueue,
        notifications,
        addNotification,
        clearNotifications: () => setNotifications([]),
        priceAlerts,
        addPriceAlert,
        login,
        adminLogin,
        register,
        verifyOTP,
        logout,
        changePassword,
        requestPasswordReset,
        completePasswordReset,
        addAsset,
        editAsset,
        deleteAsset,
        addLiability,
        editLiability,
        deleteLiability,
        addTransaction,
        deleteTransaction,
        updateBudgets,
        addInvestment,
        deleteInvestment,
        contributeToGoal,
        addGoal,
        deleteGoal,
        addReminder,
        toggleReminderPaid,
        deleteReminder,
        switchFamilyProfile,
        triggerCloudBackup,
        restoreBackup,
        linkBankAccountPlaid,
        isTabLocked,
        updateSubscriptionPlan,
      }}
    >
      {children}
    </TrackerContext.Provider>
  );
};

export const useTracker = () => {
  const context = useContext(TrackerContext);
  if (!context) throw new Error('useTracker must be used within a TrackerProvider');
  return context;
};
