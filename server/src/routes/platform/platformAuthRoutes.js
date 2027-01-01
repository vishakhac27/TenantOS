import { Router } from 'express';
import { login, logout, me } from '../../controllers/platform/platformAuthController.js';
import platformAuthMiddleware from '../../middleware/platformAuthMiddleware.js';
import { platformLoginIpLimiter, platformLoginAccountLimiter } from '../../middleware/rateLimiters.js';

const router = Router();

router.post('/login', platformLoginIpLimiter, platformLoginAccountLimiter, login);
router.post('/logout', logout);
router.get('/me', platformAuthMiddleware, me);

export default router;