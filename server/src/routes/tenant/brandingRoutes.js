import { Router } from 'express';
import { getBranding } from '../../controllers/tenant/brandingController.js';

const router = Router();

router.get('/', getBranding); // public: the login page needs it before anyone is logged in

export default router;