import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { LoginSession } from '../models/LoginSession.js';
import { Asset } from '../models/Asset.js';
import { Liability } from '../models/Liability.js';
import { Transaction } from '../models/Transaction.js';
import { Investment } from '../models/Investment.js';
import { Goal } from '../models/Goal.js';
import { Reminder } from '../models/Reminder.js';
import { Budget } from '../models/Budget.js';
import { PriceAlert } from '../models/PriceAlert.js';
import { AuditLog } from '../models/AuditLog.js';

const getActiveCutoff = () => new Date(Date.now() - env.activeWindowMinutes * 60 * 1000);

const computeSessionDuration = (session) => {
  if (!session?.loginAt) return 0;
  if (!session.isActive && typeof session.durationSeconds === 'number' && session.durationSeconds > 0) {
    return session.durationSeconds;
  }
  const endTime = session.logoutAt ? new Date(session.logoutAt) : new Date();
  return Math.max(0, Math.round((endTime.getTime() - new Date(session.loginAt).getTime()) / 1000));
};

const aggregateCountsByUser = async () => {
  const models = [
    ['assets', Asset],
    ['liabilities', Liability],
    ['transactions', Transaction],
    ['investments', Investment],
    ['goals', Goal],
    ['reminders', Reminder],
    ['budgets', Budget],
    ['priceAlerts', PriceAlert],
  ];

  const results = await Promise.all(
    models.map(async ([key, Model]) => {
      const rows = await Model.aggregate([{ $group: { _id: '$userId', count: { $sum: 1 } } }]);
      return [key, rows];
    })
  );

  const map = new Map();
  for (const [key, rows] of results) {
    for (const row of rows) {
      if (!row._id) continue;
      const uid = row._id.toString();
      if (!map.has(uid)) {
        map.set(uid, {
          assets: 0,
          liabilities: 0,
          transactions: 0,
          investments: 0,
          goals: 0,
          reminders: 0,
          budgets: 0,
          priceAlerts: 0,
          totalRecordsSubmitted: 0,
        });
      }
      const entry = map.get(uid);
      entry[key] = row.count;
      entry.totalRecordsSubmitted += row.count;
    }
  }
  return map;
};

const aggregateSessionStatsByUser = async () => {
  const sessions = await LoginSession.find({}).sort({ loginAt: -1 }).lean();
  const map = new Map();
  for (const s of sessions) {
    if (!s.userId) continue;
    const uid = s.userId.toString();
    const dur = computeSessionDuration(s);
    if (!map.has(uid)) {
      map.set(uid, {
        latestSessionDurationSeconds: dur,
        totalSessionDurationSeconds: dur,
      });
    } else {
      map.get(uid).totalSessionDurationSeconds += dur;
    }
  }
  return map;
};

/**
 * GET /api/admin/stats
 */
export const getAdminStats = async (req, res) => {
  try {
    const activeCutoff = getActiveCutoff();

    const [
      totalRegisteredUsers,
      totalCurrentlyLoggedIn,
      currentlyActiveUsers,
      totalUsersLoggedOut,
      totalActiveSessions,
      totalLoggedOutSessions,
      totalLoginEvents,
      assetsCount,
      liabilitiesCount,
      transactionsCount,
      investmentsCount,
      goalsCount,
      remindersCount,
      budgetsCount,
      priceAlertsCount,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ isCurrentlyLoggedIn: true }),
      User.countDocuments({ isCurrentlyLoggedIn: true, lastActiveAt: { $gte: activeCutoff } }),
      User.countDocuments({ isCurrentlyLoggedIn: false, lastLogoutAt: { $ne: null } }),
      LoginSession.countDocuments({ isActive: true, status: 'active' }),
      LoginSession.countDocuments({ status: 'logged_out' }),
      LoginSession.countDocuments({}),
      Asset.countDocuments({}),
      Liability.countDocuments({}),
      Transaction.countDocuments({}),
      Investment.countDocuments({}),
      Goal.countDocuments({}),
      Reminder.countDocuments({}),
      Budget.countDocuments({}),
      PriceAlert.countDocuments({}),
    ]);

    const totalProjectRecords =
      assetsCount +
      liabilitiesCount +
      transactionsCount +
      investmentsCount +
      goalsCount +
      remindersCount +
      budgetsCount +
      priceAlertsCount;

    res.json({
      success: true,
      activeWindowMinutes: env.activeWindowMinutes,
      stats: {
        totalRegisteredUsers,
        totalCurrentlyLoggedIn,
        currentlyActiveUsers,
        totalUsersLoggedOut,
        totalActiveSessions,
        totalLoggedOutSessions,
        totalLoginEvents,
        totalProjectRecords,
        breakdown: {
          assets: assetsCount,
          liabilities: liabilitiesCount,
          transactions: transactionsCount,
          investments: investmentsCount,
          goals: goalsCount,
          reminders: remindersCount,
          budgets: budgetsCount,
          priceAlerts: priceAlertsCount,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * GET /api/admin/users
 */
export const getAllUsers = async (req, res) => {
  try {
    const { search = '', role = 'all', status = 'all', plan = 'all' } = req.query;
    const activeCutoff = getActiveCutoff();

    const filter = {};
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }
    if (role !== 'all') filter.role = role;
    if (plan !== 'all') filter.plan = plan;
    if (status === 'logged_in') {
      filter.isCurrentlyLoggedIn = true;
    } else if (status === 'active') {
      filter.isCurrentlyLoggedIn = true;
      filter.lastActiveAt = { $gte: activeCutoff };
    } else if (status === 'logged_out') {
      filter.isCurrentlyLoggedIn = false;
    }

    const [users, countsMap, sessionStatsMap] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).lean(),
      aggregateCountsByUser(),
      aggregateSessionStatsByUser(),
    ]);

    const enriched = users.map((u) => {
      const uid = u._id.toString();
      const counts = countsMap.get(uid) || {
        assets: 0,
        liabilities: 0,
        transactions: 0,
        investments: 0,
        goals: 0,
        reminders: 0,
        budgets: 0,
        priceAlerts: 0,
        totalRecordsSubmitted: 0,
      };
      const sessStats = sessionStatsMap.get(uid) || {
        latestSessionDurationSeconds: 0,
        totalSessionDurationSeconds: 0,
      };
      const isCurrentlyActive =
        Boolean(u.isCurrentlyLoggedIn) &&
        Boolean(u.lastActiveAt) &&
        new Date(u.lastActiveAt) >= activeCutoff;

      return {
        id: uid,
        name: u.name,
        email: u.email,
        avatar: u.avatar,
        phone: u.phone,
        country: u.country,
        occupation: u.occupation,
        currency: u.currency,
        role: u.role,
        plan: u.plan,
        isDemoAccount: Boolean(u.isDemoAccount),
        isCurrentlyLoggedIn: u.isCurrentlyLoggedIn,
        isCurrentlyActive,
        registrationDate: u.createdAt,
        updatedAt: u.updatedAt,
        lastLoginAt: u.lastLoginAt,
        lastActiveAt: u.lastActiveAt,
        lastLogoutAt: u.lastLogoutAt,
        totalLogins: u.totalLogins || 0,
        latestSessionDurationSeconds: sessStats.latestSessionDurationSeconds,
        totalSessionDurationSeconds: sessStats.totalSessionDurationSeconds,
        recordCounts: counts,
      };
    });

    res.json({
      success: true,
      count: enriched.length,
      users: enriched,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * GET /api/admin/users/:id
 */
export const getUserDetailsById = async (req, res) => {
  try {
    const { id } = req.params;
    const activeCutoff = getActiveCutoff();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid user ID.' });
    }

    const user = await User.findById(id).lean();
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    const userId = user._id;
    const [
      loginHistoryRaw,
      auditLogs,
      assets,
      liabilities,
      transactions,
      investments,
      goals,
      reminders,
      budgets,
      priceAlerts,
    ] = await Promise.all([
      LoginSession.find({ userId }).sort({ loginAt: -1 }).limit(50).lean(),
      AuditLog.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
      Asset.find({ userId }).sort({ createdAt: -1 }).lean(),
      Liability.find({ userId }).sort({ createdAt: -1 }).lean(),
      Transaction.find({ userId }).sort({ createdAt: -1 }).lean(),
      Investment.find({ userId }).sort({ createdAt: -1 }).lean(),
      Goal.find({ userId }).sort({ createdAt: -1 }).lean(),
      Reminder.find({ userId }).sort({ createdAt: -1 }).lean(),
      Budget.find({ userId }).sort({ category: 1 }).lean(),
      PriceAlert.find({ userId }).sort({ createdAt: -1 }).lean(),
    ]);

    const loginHistory = loginHistoryRaw.map((s) => ({
      ...s,
      durationSeconds: computeSessionDuration(s),
    }));

    const totalSessionDurationSeconds = loginHistory.reduce(
      (sum, s) => sum + (s.durationSeconds || 0),
      0
    );

    const recordCounts = {
      assets: assets.length,
      liabilities: liabilities.length,
      transactions: transactions.length,
      investments: investments.length,
      goals: goals.length,
      reminders: reminders.length,
      budgets: budgets.length,
      priceAlerts: priceAlerts.length,
      totalRecordsSubmitted:
        assets.length +
        liabilities.length +
        transactions.length +
        investments.length +
        goals.length +
        reminders.length +
        budgets.length +
        priceAlerts.length,
    };

    const isCurrentlyActive =
      Boolean(user.isCurrentlyLoggedIn) &&
      Boolean(user.lastActiveAt) &&
      new Date(user.lastActiveAt) >= activeCutoff;

    res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        phone: user.phone,
        bio: user.bio,
        country: user.country,
        occupation: user.occupation,
        currency: user.currency,
        mfaEnabled: user.mfaEnabled,
        role: user.role,
        plan: user.plan,
        isDemoAccount: Boolean(user.isDemoAccount),
        isCurrentlyLoggedIn: user.isCurrentlyLoggedIn,
        isCurrentlyActive,
        registrationDate: user.createdAt,
        updatedAt: user.updatedAt,
        lastLoginAt: user.lastLoginAt,
        lastActiveAt: user.lastActiveAt,
        lastLogoutAt: user.lastLogoutAt,
        totalLogins: user.totalLogins || 0,
        latestSessionDurationSeconds: loginHistory[0]?.durationSeconds || 0,
        totalSessionDurationSeconds,
        recordCounts,
      },
      loginHistory,
      auditLogs,
      projectData: {
        assets,
        liabilities,
        transactions,
        investments,
        goals,
        reminders,
        budgets,
        priceAlerts,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * GET /api/admin/active-users
 */
export const getActiveUsers = async (req, res) => {
  try {
    const activeCutoff = getActiveCutoff();
    const activeSessions = await LoginSession.find({ isActive: true, status: 'active' })
      .populate('userId', 'name email role plan currency avatar lastActiveAt isCurrentlyLoggedIn')
      .sort({ lastActiveAt: -1 })
      .lean();

    const users = activeSessions.map((s) => ({
      sessionId: s.sessionId,
      userId: s.userId?._id?.toString() || s.userId?.toString(),
      name: s.userId?.name || s.email,
      email: s.email,
      role: s.userId?.role || 'Standard',
      plan: s.userId?.plan || 'Free',
      authType: s.authType || 'user_login',
      loginAt: s.loginAt,
      lastActiveAt: s.lastActiveAt,
      durationSeconds: computeSessionDuration(s),
      isHeartbeatFresh: new Date(s.lastActiveAt) >= activeCutoff,
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
    }));

    res.json({
      success: true,
      activeWindowMinutes: env.activeWindowMinutes,
      count: users.length,
      activeUsers: users,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * GET /api/admin/login-history
 */
export const getLoginHistory = async (req, res) => {
  try {
    const { search = '', status = 'all', limit = '100' } = req.query;
    const filter = {};
    if (status !== 'all') {
      filter.status = status;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.email = regex;
    }

    const sessions = await LoginSession.find(filter)
      .populate('userId', 'name email role plan')
      .sort({ loginAt: -1 })
      .limit(Math.min(Number(limit) || 100, 500))
      .lean();

    res.json({
      success: true,
      count: sessions.length,
      history: sessions.map((s) => ({
        id: s._id.toString(),
        sessionId: s.sessionId,
        userId: s.userId?._id?.toString() || '',
        userName: s.userId?.name || s.email,
        email: s.email,
        role: s.userId?.role || 'Standard',
        authType: s.authType || 'user_login',
        loginAt: s.loginAt,
        lastActiveAt: s.lastActiveAt,
        logoutAt: s.logoutAt,
        durationSeconds: computeSessionDuration(s),
        isActive: s.isActive,
        status: s.status,
        ipAddress: s.ipAddress,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * GET /api/admin/audit-logs
 */
export const getAdminAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(100).lean();
    res.json({
      success: true,
      logs: logs.map((l) => ({
        id: l._id.toString(),
        user: l.user,
        userEmail: l.userEmail,
        action: l.action,
        category: l.category,
        timestamp: new Date(l.createdAt).toISOString().replace('T', ' ').substring(0, 19),
        createdAt: l.createdAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
