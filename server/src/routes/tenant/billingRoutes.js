import { Router } from 'express';
import can from '../../middleware/roleMiddleware.js';
import { getBilling, postChangePlan } from '../../controllers/tenant/billingController.js';

const router = Router();

router.get('/', can('edit', 'billing'), getBilling);
router.post('/plan', can('edit', 'billing'), postChangePlan);

export default router;
