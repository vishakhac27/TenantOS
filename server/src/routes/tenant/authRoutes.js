import { Router } from 'express';
import { loginUser, getMe, refreshSession, logoutUser } from '../../controllers/tenant/authController.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import { loginIpLimiter, loginAccountLimiter } from '../../middleware/rateLimiters.js';

const router = Router();

router.post('/login', loginIpLimiter, loginAccountLimiter, loginUser);
router.post('/refresh', refreshSession);
router.post('/logout', logoutUser);
router.get('/me', authMiddleware, getMe);
router.patch('/me', authMiddleware, patchMe);
router.post('/change-password', authMiddleware, postChangePassword);


export default router;