import { Router } from 'express';
import { loginUser, getMe, refreshSession, logoutUser } from '../../controllers/tenant/authController.js';
import authMiddleware from '../../middleware/authMiddleware.js';

const router = Router();

router.post('/login', loginUser);
router.post('/refresh', refreshSession);
router.post('/logout', logoutUser);
router.get('/me', authMiddleware, getMe);

export default router;