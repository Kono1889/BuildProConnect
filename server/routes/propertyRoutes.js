import { Router } from 'express';
import {
  getProperties, getProperty, createProperty, updateProperty, deleteProperty,
  approveProperty, rejectProperty, getFeaturedProperties, getMyProperties, getAllPropertiesAdmin,
} from '../controllers/propertyController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import validate from '../middleware/validate.js';
import { createPropertyValidation, updatePropertyValidation } from '../validations/propertyValidation.js';

const router = Router();

router.get('/featured', getFeaturedProperties);
router.get('/my-listings', protect, authorize('agent'), getMyProperties);
router.get('/admin/all', protect, authorize('admin'), getAllPropertiesAdmin);
router.get('/', getProperties);
router.get('/:id', getProperty);
router.post('/', protect, authorize('agent', 'admin'), uploadImages.array('images', 10), validate(createPropertyValidation), createProperty);
router.put('/:id', protect, authorize('agent', 'admin'), uploadImages.array('images', 10), validate(updatePropertyValidation), updateProperty);
router.delete('/:id', protect, authorize('agent', 'admin'), deleteProperty);
router.put('/:id/approve', protect, authorize('admin'), approveProperty);
router.put('/:id/reject', protect, authorize('admin'), rejectProperty);

export default router;
