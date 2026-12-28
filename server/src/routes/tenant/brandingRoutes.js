import { Router } from 'express';
import multer from 'multer';
import { getBranding, update, uploadLogo, deleteLogo } from '../../controllers/tenant/brandingController.js';
import authMiddleware from '../../middleware/authMiddleware.js';
import can from '../../middleware/roleMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';
import AppError from '../../utils/AppError.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }, // 2 MB
  fileFilter: (req, file, cb) =>
    ['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype)
      ? cb(null, true)
      : cb(new AppError(400, 'INVALID_FILE', 'Only PNG, JPEG or WebP images are allowed')),
});

const router = Router();

router.get('/', getBranding); // public: the login page needs it before anyone is logged in
router.put('/', authMiddleware, can('edit', 'branding'), asyncHandler(update));
router.put('/logo', authMiddleware, can('edit', 'branding'), upload.single('logo'), asyncHandler(uploadLogo));
router.delete('/logo', authMiddleware, can('edit', 'branding'), asyncHandler(deleteLogo));

export default router;