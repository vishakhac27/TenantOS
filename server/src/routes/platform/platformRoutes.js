import { Router } from 'express';
import { createTenant } from '../../controllers/platform/tenantController.js';
import * as tenants from '../../controllers/platform/platformTenantController.js';
import * as billing from '../../controllers/platform/platformBillingController.js';
import * as settings from '../../controllers/platform/platformSettingsController.js';

const router = Router();

router.get('/dashboard', tenants.dashboard);

router.get('/tenants', tenants.list);
router.post('/tenants', createTenant); // the same registration as the public sign-up page
router.get('/tenants/:id', tenants.getOne);
router.patch('/tenants/:id/status', tenants.updateStatus);
router.patch('/tenants/:id/plan', tenants.updatePlan);

router.get('/plans', billing.plans);
router.post('/plans', billing.createPlan);
router.patch('/plans/:code', billing.updatePlan);

router.get('/subscriptions', billing.subscriptions);
router.get('/invoices', billing.invoices);
router.get('/invoices/:id', billing.invoice);
router.post('/invoices/:id/payments', billing.recordPayment);
router.post('/invoices/:id/void', billing.voidInvoice);
router.get('/payments', billing.payments);

router.get('/settings', settings.get);
router.patch('/settings', settings.update);

export default router;