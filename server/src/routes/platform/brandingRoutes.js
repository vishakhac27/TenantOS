
import { Router } from 'express';

import {
  getBranding,
  updateBranding,
} from '../../controllers/platform/brandingController.js';

import tenantMiddleware from '../../middleware/tenantMiddleware.js';
import authMiddleware from '../../middleware/authMiddleware.js';

const router = Router();

router.use(tenantMiddleware);
router.use(authMiddleware);

// Get branding
router.get('/', getBranding);

// Update branding
router.put('/', updateBranding);

export default router;
