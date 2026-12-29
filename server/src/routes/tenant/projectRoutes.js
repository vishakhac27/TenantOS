import { Router } from 'express';
import { list, getOne, create, update, remove } from '../../controllers/tenant/projectController.js';
import can from '../../middleware/roleMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';

const router = Router();

router.get('/', can('read', 'project'), asyncHandler(list));
router.get('/:id', can('read', 'project'), asyncHandler(getOne));
router.post('/', can('create', 'project'), asyncHandler(create));
router.patch('/:id', can('edit', 'project'), asyncHandler(update));
router.delete('/:id', can('delete', 'project'), asyncHandler(remove));

export default router;