import { Router } from 'express';
import {
  getAuthStatus,
  registerUser,
  loginUser,
  adminLogin,
  logoutUser,
  heartbeat,
  getCurrentUser,
  changePassword,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../utils/validationSchemas.js';

const router = Router();

router.get('/status', getAuthStatus);
router.post('/register', validateBody(registerSchema), registerUser);
router.post('/login', validateBody(loginSchema), loginUser);
router.post('/admin/login', validateBody(loginSchema), adminLogin);
router.post('/forgot-password', validateBody(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', validateBody(resetPasswordSchema), resetPassword);

router.post('/logout', authenticate, logoutUser);
router.post('/heartbeat', authenticate, heartbeat);
router.get('/me', authenticate, getCurrentUser);
router.post('/change-password', authenticate, validateBody(changePasswordSchema), changePassword);

export default router;
