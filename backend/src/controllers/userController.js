import { User } from '../models/User.js';
import { LoginSession } from '../models/LoginSession.js';
import { AuditLog } from '../models/AuditLog.js';
import { recordAudit } from '../utils/audit.js';
import { formatUserResponse, getUserRecordCounts } from './authController.js';

/**
 * GET /api/users/profile
 */
export const getUserProfile = async (req, res) => {
  try {
    const counts = await getUserRecordCounts(req.user._id);
    const loginHistory = await LoginSession.find({ userId: req.user._id })
      .sort({ loginAt: -1 })
      .limit(15)
      .lean();
    const recentActivity = await AuditLog.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean();

    res.json({
      success: true,
      user: formatUserResponse(req.user, counts),
      loginHistory,
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * PUT /api/users/profile
 */
export const updateUserProfile = async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'avatar',
      'phone',
      'bio',
      'country',
      'occupation',
      'currency',
      'mfaEnabled',
      'plan',
      'familyMembers',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.validatedBody[field] !== undefined) {
        updates[field] = req.validatedBody[field];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    if (updates.plan) {
      await recordAudit({
        user: updatedUser,
        action: `Subscription plan updated to ${updates.plan}`,
        category: 'subscription',
      });
    } else if (updates.currency) {
      await recordAudit({
        user: updatedUser,
        action: `Preferred currency changed to ${updates.currency}`,
        category: 'profile',
      });
    } else {
      await recordAudit({
        user: updatedUser,
        action: 'Updated user profile details',
        category: 'profile',
      });
    }

    const counts = await getUserRecordCounts(updatedUser._id);

    res.json({
      success: true,
      user: formatUserResponse(updatedUser, counts),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
