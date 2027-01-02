import { Router } from 'express';
import can from '../../middleware/roleMiddleware.js';
import {
  getCompanySettings, patchCompanySettings, getDashboard,
} from '../../controllers/tenant/workspaceController.js';

const router = Router();

router.get('/company', can('edit', 'company'), getCompanySettings);
router.patch('/company', can('edit', 'company'), patchCompanySettings);
router.get('/dashboard', getDashboard); // every logged-in user, each one sees only the numbers they may read

export default router;