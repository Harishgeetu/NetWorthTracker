import { Asset } from '../models/Asset.js';
import { Liability } from '../models/Liability.js';
import { Transaction } from '../models/Transaction.js';
import { Investment } from '../models/Investment.js';
import { PriceAlert } from '../models/PriceAlert.js';
import { Budget } from '../models/Budget.js';
import { Goal } from '../models/Goal.js';
import { Reminder } from '../models/Reminder.js';
import { AuditLog } from '../models/AuditLog.js';
import { convertCurrency } from '../utils/currency.js';
import { recordAudit } from '../utils/audit.js';

const mapDoc = (doc) => {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  obj.id = obj._id.toString();
  return obj;
};

const DEFAULT_BUDGETS = {
  Food: 600,
  Bills: 400,
  Shopping: 500,
  Travel: 300,
  Entertainment: 250,
  'Rent/Mortgage': 2000,
};

export const getDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;
    const profileId = req.query.profileId ? String(req.query.profileId) : null;
    const profileFilter = profileId ? { userId, profileId } : { userId };

    const [assets, liabilities, transactions, investments, priceAlerts, budgetDocs, goals, reminders, auditLogs] =
      await Promise.all([
        Asset.find(profileFilter).sort({ createdAt: -1 }).lean(),
        Liability.find(profileFilter).sort({ createdAt: -1 }).lean(),
        Transaction.find(profileFilter).sort({ date: -1, createdAt: -1 }).lean(),
        Investment.find({ userId }).sort({ createdAt: -1 }).lean(),
        PriceAlert.find({ userId }).sort({ createdAt: -1 }).lean(),
        Budget.find({ userId }).lean(),
        Goal.find({ userId }).sort({ createdAt: -1 }).lean(),
        Reminder.find({ userId }).sort({ dueDate: 1, createdAt: -1 }).lean(),
        AuditLog.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
      ]);

    const budgets = { ...DEFAULT_BUDGETS };
    for (const b of budgetDocs) {
      budgets[b.category] = b.limit;
    }

    res.json({
      success: true,
      data: {
        assets: assets.map(mapDoc),
        liabilities: liabilities.map(mapDoc),
        transactions: transactions.map(mapDoc),
        investments: investments.map(mapDoc),
        priceAlerts: priceAlerts.map(mapDoc),
        budgets,
        goals: goals.map(mapDoc),
        reminders: reminders.map(mapDoc),
        auditLogs: auditLogs.map((l) => ({
          id: l._id.toString(),
          action: l.action,
          user: l.user,
          timestamp: new Date(l.createdAt).toISOString().replace('T', ' ').substring(0, 19),
        })),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getAssets = async (req, res) => {
  try {
    const items = await Asset.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, assets: items.map(mapDoc) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createAsset = async (req, res) => {
  try {
    const asset = await Asset.create({
      ...req.validatedBody,
      userId: req.user._id,
    });
    await recordAudit({
      user: req.user,
      action: `Added new asset: ${asset.name} (${asset.type})`,
      category: 'asset',
    });
    res.status(201).json({ success: true, asset: mapDoc(asset) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateAsset = async (req, res) => {
  try {
    const asset = await Asset.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: req.validatedBody },
      { new: true, runValidators: true }
    );
    if (!asset) {
      return res.status(404).json({ success: false, error: 'Asset not found or access denied.' });
    }
    await recordAudit({
      user: req.user,
      action: `Updated asset properties: ${asset.name}`,
      category: 'asset',
    });
    res.json({ success: true, asset: mapDoc(asset) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!asset) {
      return res.status(404).json({ success: false, error: 'Asset not found or access denied.' });
    }
    await recordAudit({
      user: req.user,
      action: `Deleted asset: ${asset.name}`,
      category: 'asset',
    });
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getLiabilities = async (req, res) => {
  try {
    const items = await Liability.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, liabilities: items.map(mapDoc) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createLiability = async (req, res) => {
  try {
    const liability = await Liability.create({
      ...req.validatedBody,
      userId: req.user._id,
    });
    await recordAudit({
      user: req.user,
      action: `Added new liability: ${liability.name} (${liability.type})`,
      category: 'liability',
    });
    res.status(201).json({ success: true, liability: mapDoc(liability) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateLiability = async (req, res) => {
  try {
    const liability = await Liability.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: req.validatedBody },
      { new: true, runValidators: true }
    );
    if (!liability) {
      return res.status(404).json({ success: false, error: 'Liability not found or access denied.' });
    }
    await recordAudit({
      user: req.user,
      action: `Updated liability properties: ${liability.name}`,
      category: 'liability',
    });
    res.json({ success: true, liability: mapDoc(liability) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteLiability = async (req, res) => {
  try {
    const liability = await Liability.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!liability) {
      return res.status(404).json({ success: false, error: 'Liability not found or access denied.' });
    }
    await recordAudit({
      user: req.user,
      action: `Deleted liability: ${liability.name}`,
      category: 'liability',
    });
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const items = await Transaction.find({ userId: req.user._id })
      .sort({ date: -1, createdAt: -1 })
      .lean();
    res.json({ success: true, transactions: items.map(mapDoc) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createTransaction = async (req, res) => {
  try {
    const tx = await Transaction.create({
      ...req.validatedBody,
      userId: req.user._id,
    });
    await recordAudit({
      user: req.user,
      action: `Recorded transaction: ${tx.title} (${tx.type})`,
      category: 'transaction',
    });
    res.status(201).json({ success: true, transaction: mapDoc(tx) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const tx = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!tx) {
      return res.status(404).json({ success: false, error: 'Transaction not found or access denied.' });
    }
    await recordAudit({
      user: req.user,
      action: `Deleted transaction record: ${tx.title}`,
      category: 'transaction',
    });
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getInvestments = async (req, res) => {
  try {
    const [investments, priceAlerts] = await Promise.all([
      Investment.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
      PriceAlert.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
    ]);
    res.json({
      success: true,
      investments: investments.map(mapDoc),
      priceAlerts: priceAlerts.map(mapDoc),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createInvestment = async (req, res) => {
  try {
    const inv = await Investment.create({
      ...req.validatedBody,
      userId: req.user._id,
    });
    await recordAudit({
      user: req.user,
      action: `Added investment holding: ${inv.symbol} (${inv.shares} shares)`,
      category: 'investment',
    });
    res.status(201).json({ success: true, investment: mapDoc(inv) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteInvestment = async (req, res) => {
  try {
    const inv = await Investment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!inv) {
      return res.status(404).json({ success: false, error: 'Investment not found or access denied.' });
    }
    await recordAudit({
      user: req.user,
      action: `Removed investment holding: ${inv.symbol}`,
      category: 'investment',
    });
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createPriceAlert = async (req, res) => {
  try {
    const alert = await PriceAlert.create({
      ...req.validatedBody,
      userId: req.user._id,
    });
    await recordAudit({
      user: req.user,
      action: `Created investment price trigger alert: ${alert.symbol}`,
      category: 'investment',
    });
    res.status(201).json({ success: true, priceAlert: mapDoc(alert) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deletePriceAlert = async (req, res) => {
  try {
    const alert = await PriceAlert.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!alert) {
      return res.status(404).json({ success: false, error: 'Price alert not found or access denied.' });
    }
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const upsertBudget = async (req, res) => {
  try {
    const { category, limit, currency } = req.validatedBody;
    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, category },
      {
        $set: {
          limit,
          currency: currency || req.user.currency || 'USD',
        },
      },
      { upsert: true, new: true }
    );
    await recordAudit({
      user: req.user,
      action: `Updated monthly budget limit for ${category} to ${limit}`,
      category: 'budget',
    });
    res.json({ success: true, budget: mapDoc(budget) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createGoal = async (req, res) => {
  try {
    const goal = await Goal.create({
      ...req.validatedBody,
      current: 0,
      userId: req.user._id,
    });
    await recordAudit({
      user: req.user,
      action: `Added financial goal: ${goal.name}`,
      category: 'goal',
    });
    res.status(201).json({ success: true, goal: mapDoc(goal) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const contributeToGoal = async (req, res) => {
  try {
    const { amount, fromAssetId } = req.validatedBody;
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    const asset = await Asset.findOne({ _id: fromAssetId, userId: req.user._id });

    if (!goal || !asset) {
      return res.status(404).json({ success: false, error: 'Asset or Goal not found.' });
    }

    const userCurrency = req.user.currency || 'USD';
    const convertedAmount = convertCurrency(amount, userCurrency, asset.currency);

    if (asset.value < convertedAmount) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient funds in the selected asset account',
      });
    }

    asset.value = Number((asset.value - convertedAmount).toFixed(2));
    await asset.save();

    goal.current = Number((goal.current + amount).toFixed(2));
    await goal.save();

    const tx = await Transaction.create({
      userId: req.user._id,
      title: `Contribution: ${goal.name}`,
      category: 'Shopping',
      type: 'expense',
      amount,
      date: new Date().toISOString().split('T')[0],
      currency: userCurrency,
      description: `Funded via ${asset.name}`,
    });

    await recordAudit({
      user: req.user,
      action: `Contributed ${amount} to goal "${goal.name}" from asset "${asset.name}"`,
      category: 'goal',
    });

    res.json({
      success: true,
      goal: mapDoc(goal),
      asset: mapDoc(asset),
      transaction: mapDoc(tx),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ success: false, error: 'Goal not found or access denied.' });
    }
    await recordAudit({
      user: req.user,
      action: `Deleted financial goal: ${goal.name}`,
      category: 'goal',
    });
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createReminder = async (req, res) => {
  try {
    const reminder = await Reminder.create({
      ...req.validatedBody,
      paid: false,
      userId: req.user._id,
    });
    await recordAudit({
      user: req.user,
      action: `Created bill reminder: ${reminder.title}`,
      category: 'reminder',
    });
    res.status(201).json({ success: true, reminder: mapDoc(reminder) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const toggleReminderPaid = async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, userId: req.user._id });
    if (!reminder) {
      return res.status(404).json({ success: false, error: 'Reminder not found or access denied.' });
    }

    reminder.paid = !reminder.paid;
    await reminder.save();

    let updatedAsset = null;
    let createdTx = null;

    if (reminder.paid) {
      const bankAsset = await Asset.findOne({ userId: req.user._id, type: 'Bank' }).sort({ createdAt: 1 });
      if (bankAsset) {
        bankAsset.value = Math.max(0, Number((bankAsset.value - reminder.amount).toFixed(2)));
        await bankAsset.save();
        updatedAsset = mapDoc(bankAsset);
      }

      const tx = await Transaction.create({
        userId: req.user._id,
        title: `Bill Payment: ${reminder.title}`,
        category: 'Bills',
        type: 'expense',
        amount: reminder.amount,
        date: new Date().toISOString().split('T')[0],
        currency: 'USD',
        description: `Scheduled ${reminder.frequency} payment`,
      });
      createdTx = mapDoc(tx);

      await recordAudit({
        user: req.user,
        action: `Paid scheduled bill: ${reminder.title}`,
        category: 'reminder',
      });
    }

    res.json({
      success: true,
      reminder: mapDoc(reminder),
      updatedAsset,
      transaction: createdTx,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!reminder) {
      return res.status(404).json({ success: false, error: 'Reminder not found or access denied.' });
    }
    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const linkPlaidBank = async (req, res) => {
  try {
    const { bankName } = req.validatedBody;
    const randomNum = Math.floor(Math.random() * 8000 + 3000);

    const asset = await Asset.create({
      userId: req.user._id,
      name: `${bankName} Checking`,
      type: 'Bank',
      value: randomNum,
      currency: 'USD',
      details: 'Plaid Sync Sandbox Link',
    });

    const transaction = await Transaction.create({
      userId: req.user._id,
      title: `Plaid Sync: ${bankName}`,
      category: 'Salary',
      type: 'income',
      amount: randomNum,
      date: new Date().toISOString().split('T')[0],
      currency: 'USD',
      description: 'Initial Plaid balance sync',
    });

    await recordAudit({
      user: req.user,
      action: `Linked ${bankName} account via Plaid API Sandbox`,
      category: 'asset',
    });

    res.status(201).json({
      success: true,
      asset: mapDoc(asset),
      transaction: mapDoc(transaction),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const restoreUserData = async (req, res) => {
  try {
    const { assets = [], liabilities = [], transactions = [], investments = [], budgets = {}, goals = [], reminders = [] } = req.body || {};
    const userId = req.user._id;

    await Promise.all([
      Asset.deleteMany({ userId }),
      Liability.deleteMany({ userId }),
      Transaction.deleteMany({ userId }),
      Investment.deleteMany({ userId }),
      Budget.deleteMany({ userId }),
      Goal.deleteMany({ userId }),
      Reminder.deleteMany({ userId }),
    ]);

    const sanitizeItems = (arr, extra = {}) =>
      (Array.isArray(arr) ? arr : []).map((item) => {
        const copy = { ...item, ...extra, userId };
        delete copy._id;
        delete copy.id;
        return copy;
      });

    if (assets.length) await Asset.insertMany(sanitizeItems(assets));
    if (liabilities.length) await Liability.insertMany(sanitizeItems(liabilities));
    if (transactions.length) await Transaction.insertMany(sanitizeItems(transactions));
    if (investments.length) await Investment.insertMany(sanitizeItems(investments));
    if (goals.length) await Goal.insertMany(sanitizeItems(goals));
    if (reminders.length) await Reminder.insertMany(sanitizeItems(reminders));

    const budgetEntries = Object.entries(budgets || {});
    if (budgetEntries.length) {
      await Budget.insertMany(
        budgetEntries.map(([category, limit]) => ({
          userId,
          category,
          limit: Number(limit) || 0,
          currency: req.user.currency || 'USD',
        }))
      );
    }

    await recordAudit({
      user: req.user,
      action: 'Database successfully restored from secure .wtb backup',
      category: 'security',
    });

    res.json({ success: true, message: 'Backup restored to MongoDB successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
