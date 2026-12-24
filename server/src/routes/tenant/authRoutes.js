
import { Router } from 'express';

import {
  loginUser,
  getMe,
  refreshSession,
  logoutUser,
} from '../../controllers/tenant/authController.js';

import authMiddleware from '../../middleware/authMiddleware.js';
import { authLimiter } from '../../middleware/rateLimiter.js';

const router = Router();

router.post('/login', authLimiter, loginUser);
router.post('/refresh', authLimiter, refreshSession);
router.post('/logout', logoutUser);
router.get('/me', authMiddleware, getMe);

export default router;
