
import { Router } from 'express';
import can from '../../middleware/roleMiddleware.js';

import {
  getCompanySettings,
  patchCompanySettings,
} from '../../controllers/tenant/workspaceController.js';

import {
  getDashboardStats,
} from '../../controllers/tenant/dashboardController.js';

const router = Router();

router.get('/company', can('edit', 'company'), getCompanySettings);
router.patch('/company', can('edit', 'company'), patchCompanySettings);

router.get('/dashboard', getDashboardStats);

export default router;
