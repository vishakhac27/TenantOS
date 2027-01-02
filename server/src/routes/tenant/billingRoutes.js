import { Router } from 'express';
import { summary, plans, invoices, invoice, payments } from '../../controllers/tenant/billingController.js';
import can from '../../middleware/roleMiddleware.js';

const router = Router();

router.use(can('read', 'billing')); // members have no billing access by default

router.get('/summary', summary);
router.get('/plans', plans);
router.get('/invoices', invoices);
router.get('/invoices/:id', invoice);
router.get('/payments', payments);

export default router;