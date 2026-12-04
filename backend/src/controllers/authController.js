import crypto from 'crypto';
import bcrypt from 'bcryptjs';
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
import { signAuthToken } from '../middleware/authMiddleware.js';
import { recordAudit } from '../utils/audit.js';

const getRequestMeta = (req) => ({
  ipAddress: req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || '',
  userAgent: req.headers['user-agent'] || '',
});

const getUserRecordCounts = async (userId) => {
  const [assets, liabilities, transactions, investments, goals, reminders, budgets, priceAlerts] =
    await Promise.all([
      Asset.countDocuments({ userId }),
      Liability.countDocuments({ userId }),
      Transaction.countDocuments({ userId }),
      Investment.countDocuments({ userId }),
      Goal.countDocuments({ userId }),
      Reminder.countDocuments({ userId }),
      Budget.countDocuments({ userId }),
      PriceAlert.countDocuments({ userId }),
    ]);

  return {
    assets,
    liabilities,
    transactions,
    investments,
    goals,
    reminders,
    budgets,
    priceAlerts,
    totalRecordsSubmitted:
      assets + liabilities + transactions + investments + goals + reminders + budgets + priceAlerts,
  };
};

const formatUserResponse = (userDoc, counts = null) => ({
  id: userDoc._id.toString(),
  name: userDoc.name,
  email: userDoc.email,
  avatar: userDoc.avatar,
  phone: userDoc.phone,
  bio: userDoc.bio,
  country: userDoc.country,
  occupation: userDoc.occupation,
  currency: userDoc.currency,
  mfaEnabled: userDoc.mfaEnabled,
  role: userDoc.role,
  plan: userDoc.plan,
  isDemoAccount: Boolean(userDoc.isDemoAccount),
  familyMembers: userDoc.familyMembers,
  isCurrentlyLoggedIn: userDoc.isCurrentlyLoggedIn,
  lastLoginAt: userDoc.lastLoginAt,
  lastActiveAt: userDoc.lastActiveAt,
  lastLogoutAt: userDoc.lastLogoutAt,
  totalLogins: userDoc.totalLogins,
  createdAt: userDoc.createdAt,
  updatedAt: userDoc.updatedAt,
  ...(counts ? { recordCounts: counts } : {}),
});

const createSessionAndToken = async (user, req, authType) => {
  const now = new Date();
  const sessionId = `sess_${crypto.randomUUID()}`;
  const meta = getRequestMeta(req);

  await LoginSession.create({
    userId: user._id,
    email: user.email,
    sessionId,
    authType,
    loginAt: now,
    lastActiveAt: now,
    logoutAt: null,
    durationSeconds: 0,
    isActive: true,
    status: 'active',
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const token = signAuthToken(user, sessionId);
  return { token, sessionId, now };
};

/**
 * GET /api/auth/status
 */
export const getAuthStatus = async (req, res) => {
  res.json({
    success: true,
    authProvider: 'mongodb-jwt-bcrypt',
    demoEnabled: env.seedDemoUsers,
  });
};

/**
 * POST /api/auth/register
 * Registers a standard user in MongoDB with bcrypt-hashed password.
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, currency, phone, occupation, country } = req.validatedBody;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email address already exists. Please sign in instead.',
      });
    }

    const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);
    const now = new Date();

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      currency: currency || 'USD',
      phone: phone || '',
      occupation: occupation || '',
      country: country || '',
      role: 'Standard', // Registration always creates Standard user
      plan: 'Free',
      isCurrentlyLoggedIn: true,
      lastLoginAt: now,
      lastActiveAt: now,
      totalLogins: 1,
    });

    const { token, sessionId } = await createSessionAndToken(user, req, 'registration');

    await recordAudit({
      user,
      action: 'User registered account successfully',
      category: 'auth',
    });

    const counts = await getUserRecordCounts(user._id);

    res.status(201).json({
      success: true,
      token,
      sessionId,
      user: formatUserResponse(user, counts),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * POST /api/auth/login
 * Standard User Email & Password login verified against bcrypt hash in MongoDB.
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.validatedBody;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.',
      });
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      await recordAudit({
        user,
        action: 'Failed login attempt (incorrect password)',
        category: 'security',
      });
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.',
      });
    }

    const { token, sessionId, now } = await createSessionAndToken(user, req, 'user_login');

    user.isCurrentlyLoggedIn = true;
    user.lastLoginAt = now;
    user.lastActiveAt = now;
    user.totalLogins = (user.totalLogins || 0) + 1;
    await user.save();

    await recordAudit({
      user,
      action: 'User logged in with email & password',
      category: 'auth',
    });

    const counts = await getUserRecordCounts(user._id);

    res.json({
      success: true,
      token,
      sessionId,
      user: formatUserResponse(user, counts),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * POST /api/auth/admin/login
 * Dedicated Admin Login endpoint verifying credentials AND Admin role in MongoDB.
 */
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.validatedBody;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid administrator email or password.',
      });
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      await recordAudit({
        user,
        action: 'Failed admin login attempt (incorrect password)',
        category: 'security',
      });
      return res.status(401).json({
        success: false,
        error: 'Invalid administrator email or password.',
      });
    }

    if (user.role !== 'Admin') {
      await recordAudit({
        user,
        action: 'Blocked non-admin user from Admin Login portal',
        category: 'security',
      });
      return res.status(403).json({
        success: false,
        error: 'Access denied. This account does not have Administrator privileges.',
      });
    }

    const { token, sessionId, now } = await createSessionAndToken(user, req, 'admin_login');

    user.isCurrentlyLoggedIn = true;
    user.lastLoginAt = now;
    user.lastActiveAt = now;
    user.totalLogins = (user.totalLogins || 0) + 1;
    await user.save();

    await recordAudit({
      user,
      action: 'Administrator signed in via Admin Portal',
      category: 'auth',
    });

    const counts = await getUserRecordCounts(user._id);

    res.json({
      success: true,
      token,
      sessionId,
      user: formatUserResponse(user, counts),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * POST /api/auth/logout
 * Marks active session logged out, computes final session duration, and updates User state.
 */
export const logoutUser = async (req, res) => {
  try {
    const user = req.user;
    const now = new Date();
    const session = req.sessionDoc;

    if (session) {
      const durationSeconds = Math.max(
        0,
        Math.round((now.getTime() - new Date(session.loginAt).getTime()) / 1000)
      );
      await LoginSession.updateOne(
        { _id: session._id },
        {
          $set: {
            isActive: false,
            status: 'logged_out',
            logoutAt: now,
            lastActiveAt: now,
            durationSeconds,
          },
        }
      );
    } else {
      await LoginSession.updateMany(
        { userId: user._id, isActive: true },
        {
          $set: {
            isActive: false,
            status: 'logged_out',
            logoutAt: now,
            lastActiveAt: now,
          },
        }
      );
    }

    const remainingActiveSessions = await LoginSession.countDocuments({
      userId: user._id,
      isActive: true,
    });

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          lastLogoutAt: now,
          isCurrentlyLoggedIn: remainingActiveSessions > 0,
        },
      }
    );

    await recordAudit({
      user,
      action: 'User logged out',
      category: 'auth',
    });

    res.json({
      success: true,
      message: 'Logged out successfully.',
      logoutAt: now.toISOString(),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * POST /api/auth/heartbeat
 */
export const heartbeat = async (req, res) => {
  try {
    const now = new Date();
    const session = req.sessionDoc;
    const durationSeconds = session
      ? Math.max(0, Math.round((now.getTime() - new Date(session.loginAt).getTime()) / 1000))
      : 0;

    await Promise.all([
      User.updateOne(
        { _id: req.user._id },
        { $set: { lastActiveAt: now, isCurrentlyLoggedIn: true } }
      ),
      session
        ? LoginSession.updateOne(
            { _id: session._id },
            { $set: { lastActiveAt: now, durationSeconds } }
          )
        : Promise.resolve(),
    ]);

    res.json({ success: true, lastActiveAt: now.toISOString(), durationSeconds });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * GET /api/auth/me
 */
export const getCurrentUser = async (req, res) => {
  try {
    const counts = await getUserRecordCounts(req.user._id);
    const recentSessions = await LoginSession.find({ userId: req.user._id })
      .sort({ loginAt: -1 })
      .limit(10)
      .lean();

    res.json({
      success: true,
      sessionId: req.sessionId,
      user: formatUserResponse(req.user, counts),
      recentSessions,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * POST /api/auth/change-password
 */
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.validatedBody;
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, error: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, env.bcryptSaltRounds);
    await user.save();

    await recordAudit({
      user,
      action: 'Updated account password',
      category: 'security',
    });

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * POST /api/auth/forgot-password
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.resetPasswordTokenHash = tokenHash;
      user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();

      await recordAudit({
        user,
        action: 'Requested password reset token',
        category: 'security',
      });

      return res.json({
        success: true,
        message:
          'Password reset instructions generated. Enter your reset token below to set a new password (no external email SMTP server is configured in local mode).',
        ...(env.nodeEnv !== 'production' ? { devResetToken: rawToken } : {}),
      });
    }

    return res.json({
      success: true,
      message: 'If an account exists for that email, reset instructions have been prepared.',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * POST /api/auth/reset-password
 */
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.validatedBody;
    const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpiresAt');

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Reset token is invalid or has expired.',
      });
    }

    user.passwordHash = await bcrypt.hash(newPassword, env.bcryptSaltRounds);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpiresAt = null;
    await user.save();

    await recordAudit({
      user,
      action: 'Completed password reset via reset token',
      category: 'security',
    });

    res.json({
      success: true,
      message: 'Password has been reset successfully. You can now sign in.',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export { formatUserResponse, getUserRecordCounts };
