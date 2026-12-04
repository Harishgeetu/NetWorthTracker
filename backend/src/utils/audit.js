import { AuditLog } from '../models/AuditLog.js';

export const recordAudit = async ({ user, action, category = 'system', metadata = {} }) => {
  try {
    if (!action) return null;
    return await AuditLog.create({
      userId: user?._id || null,
      user: user?.name || user?.email || 'System',
      userEmail: user?.email || '',
      action,
      category,
      metadata,
    });
  } catch (err) {
    console.error('AuditLog write error:', err.message);
    return null;
  }
};
