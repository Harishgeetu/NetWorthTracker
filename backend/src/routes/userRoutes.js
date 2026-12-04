import { Router } from 'express';
import { getUserProfile, updateUserProfile } from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { profileUpdateSchema } from '../utils/validationSchemas.js';

const router = Router();

router.use(authenticate);

router.get('/profile', getUserProfile);
router.put('/profile', validateBody(profileUpdateSchema), updateUserProfile);

export default router;
