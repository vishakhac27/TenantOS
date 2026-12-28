import { Router } from 'express';
import { get, update } from '../../controllers/tenant/featureController.js';
import can from '../../middleware/roleMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';

const router = Router();

router.get('/', get); // any logged-in user: the app needs the flags to hide features that are off
router.put('/', can('edit', 'feature'), asyncHandler(update));

export default router;