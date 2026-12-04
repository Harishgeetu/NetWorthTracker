import { Router } from 'express';
import {
  getAdminStats,
  getAllUsers,
  getUserDetailsById,
  getActiveUsers,
  getLoginHistory,
  getAdminAuditLogs,
} from '../controllers/adminController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserDetailsById);
router.get('/active-users', getActiveUsers);
router.get('/login-history', getLoginHistory);
router.get('/audit-logs', getAdminAuditLogs);

export default router;
