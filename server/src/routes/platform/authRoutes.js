
import { Router } from 'express';

import {
  registerTenant,
  loginUser,
  getCurrentUser,
} from '../../controllers/authController.js';

import tenantMiddleware from '../../middleware/tenantMiddleware.js';
import authMiddleware from '../../middleware/authMiddleware.js';

const router = Router();

router.post('/register', registerTenant);
router.post('/login', loginUser);

router.get(
  '/me',
  tenantMiddleware,
  authMiddleware,
  getCurrentUser
);

export default router;
