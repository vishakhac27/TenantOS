import { Router } from 'express';
import platformAuthMiddleware from '../../middleware/platformAuthMiddleware.js';
import { authLimiter } from '../../middleware/rateLimiters.js';
import {
  postPlatformLogin,
  getPlatformDashboard,
  getPlatformTenants,
  patchPlatformTenantStatus,
  getPlatformPlans,
  patchPlatformPlan,
  getPlatformBilling,
} from '../../controllers/platform/platformController.js';

const router = Router();

router.post('/auth/login', authLimiter, postPlatformLogin);

// Protected Super Admin routes
router.use(platformAuthMiddleware);
router.get('/dashboard', getPlatformDashboard);
router.get('/tenants', getPlatformTenants);
router.patch('/tenants/:id/status', patchPlatformTenantStatus);
router.get('/plans', getPlatformPlans);
router.patch('/plans/:id', patchPlatformPlan);
router.get('/billing', getPlatformBilling);

export default router;
