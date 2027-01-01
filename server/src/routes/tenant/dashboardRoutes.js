
import { Router } from 'express';

import { getDashboardStats } from '../../controllers/tenant/dashboardController.js';

import tenantMiddleware from '../../middleware/tenantMiddleware.js';
import authMiddleware from '../../middleware/authMiddleware.js';

const router = Router();

router.use(tenantMiddleware);
router.use(authMiddleware);

router.get('/', getDashboardStats);

export default router;
