import { Router } from 'express';
import { getUsers, getUser, updateProfile, updateAvatar, suspendUser, activateUser, getAgents } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';

const router = Router();

router.get('/agents', getAgents);
router.get('/', protect, authorize('admin'), getUsers);
router.get('/:id', protect, getUser);
router.put('/profile', protect, updateProfile);
router.put('/avatar', protect, uploadSingle, updateAvatar);
router.put('/:id/suspend', protect, authorize('admin'), suspendUser);
router.put('/:id/activate', protect, authorize('admin'), activateUser);

export default router;
