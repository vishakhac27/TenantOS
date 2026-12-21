
import { Router } from 'express';
import { registerTenant } from '../../controllers/authController.js';

const router = Router();

router.post('/register', registerTenant);

export default router;
