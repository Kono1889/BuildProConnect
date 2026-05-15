import { Router } from 'express';
import { uploadSingleImage, uploadMultipleImages, deleteImage } from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import { uploadImages, uploadSingle } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(protect);

router.post('/single', uploadLimiter, uploadSingle, uploadSingleImage);
router.post('/multiple', uploadLimiter, uploadImages.array('images', 10), uploadMultipleImages);
router.delete('/:publicId', deleteImage);

export default router;
