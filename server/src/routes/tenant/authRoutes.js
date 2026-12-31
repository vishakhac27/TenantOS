import { Router } from 'express';

import {
  loginUser,
  getMe,
  refreshSession,
  logoutUser,
} from '../../controllers/tenant/authController.js';

import authMiddleware from '../../middleware/authMiddleware.js';

import {
  loginIpLimiter,
  loginAccountLimiter,
} from '../../middleware/rateLimiters.js';

const router = Router();

// Login with two security limiters
router.post(
  '/login',
  loginIpLimiter,
  loginAccountLimiter,
  loginUser
);

router.post('/refresh', loginIpLimiter, refreshSession);
router.post('/logout', logoutUser);
router.get('/me', authMiddleware, getMe);

export default router;