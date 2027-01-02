import { Router } from 'express';
import {
  loginUser, refreshSession, logoutUser, getMe, patchMe, postChangePassword,
} from '../../controllers/tenant/authController.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import { loginIpLimiter, loginAccountLimiter, changePasswordLimiter } from '../../middleware/rateLimiters.js';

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
router.patch('/me', authMiddleware, patchMe);
router.post('/change-password', authMiddleware, changePasswordLimiter, postChangePassword);

export default router;