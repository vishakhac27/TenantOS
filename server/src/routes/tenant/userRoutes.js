import { Router } from 'express';
import { list, getOne, update } from '../../controllers/tenant/userController.js';
import can from '../../middleware/roleMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';

const router = Router();

router.get('/', can('read', 'member'), asyncHandler(list));
router.get('/:id', can('read', 'member'), asyncHandler(getOne));
router.patch('/:id', can('edit', 'member'), asyncHandler(update));

export default router;
