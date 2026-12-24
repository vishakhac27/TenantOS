import { Router } from 'express';
import { listPermissions } from '../../controllers/tenant/permissionController.js';
import can from '../../middleware/roleMiddleware.js';

const router = Router();

router.get('/', can('read', 'role'), listPermissions);

export default router;