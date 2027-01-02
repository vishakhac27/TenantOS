import { Router } from 'express';
import { createTenant, getTenantBySubdomain, checkSubdomain } from '../../controllers/platform/tenantController.js';
import { subdomainCheckLimiter } from '../../middleware/rateLimiters.js';

const router = Router();

router.post('/', createTenant);
router.get('/check-subdomain', subdomainCheckLimiter, checkSubdomain); // before '/:subdomain'
router.get('/:subdomain', getTenantBySubdomain);

export default router;