
import { Router } from 'express';

import {
  fetchRoles,
  fetchRole,
  addRole,
  editRole,
  removeRole,
} from '../../controllers/platform/roleController.js';

import tenantMiddleware from '../../middleware/tenantMiddleware.js';
import authMiddleware from '../../middleware/authMiddleware.js';

const router = Router();

router.use(tenantMiddleware);
router.use(authMiddleware);

router.get('/', fetchRoles);
router.get('/:id', fetchRole);
router.post('/', addRole);
router.put('/:id', editRole);
router.delete('/:id', removeRole);

export default router;
