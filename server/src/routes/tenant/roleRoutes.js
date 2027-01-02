import { Router } from 'express';
import {
    list,
    getById,
    create,
    update,
    remove,
} from '../../controllers/tenant/roleController.js';

import can from '../../middleware/roleMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';

const router = Router();

// Get all roles
router.get('/', can('read', 'role'), asyncHandler(list));

// Get a single role by ID
router.get('/:id', can('read', 'role'), asyncHandler(getById));

// Create a new role
router.post('/', can('create', 'role'), asyncHandler(create));

// Update an existing role
router.put('/:id', can('edit', 'role'), asyncHandler(update));

// Delete a role
router.delete('/:id', can('delete', 'role'), asyncHandler(remove));

export default router;