import { Router } from 'express';
import can from '../../middleware/roleMiddleware.js';
import { getCompanySettings, patchCompanySettings, getDashboard } from '../../controllers/tenant/workspaceController.js';

const router = Router();

router.get('/company', getCompanySettings);
router.patch('/company', can('edit', 'branding'), patchCompanySettings);
router.get('/dashboard', getDashboard);

export default router;
