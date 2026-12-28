import { Router } from 'express';
import { list, create, update, remove } from '../../controllers/tenant/roleController.js';
import can from '../../middleware/roleMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';

const router = Router();

router.get('/', can('read', 'role'), asyncHandler(list));
router.post('/', can('create', 'role'), asyncHandler(create));
router.put('/:id', can('edit', 'role'), asyncHandler(update));
router.delete('/:id', can('delete', 'role'), asyncHandler(remove));

export default router;