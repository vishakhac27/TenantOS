import { Router } from 'express';
import { getBranding, update } from '../../controllers/tenant/brandingController.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import can from '../../middleware/roleMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';

const router = Router();

router.get('/', getBranding); // public: the login page needs it before anyone is logged in
router.put('/', authMiddleware, can('edit', 'branding'), asyncHandler(update));

export default router;