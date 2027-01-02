import { Router } from 'express';
import { list, create, remove, verify, accept } from '../../controllers/tenant/invitationController.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import can from '../../middleware/roleMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';

const router = Router();

// Public: the invited person is not logged in yet
router.post('/verify', asyncHandler(verify));
router.post('/accept', asyncHandler(accept));

// Only users who may invite
router.get('/', authMiddleware, can('invite', 'member'), asyncHandler(list));
router.post('/', authMiddleware, can('invite', 'member'), asyncHandler(create));
router.delete('/:id', authMiddleware, can('invite', 'member'), asyncHandler(remove));

export default router;