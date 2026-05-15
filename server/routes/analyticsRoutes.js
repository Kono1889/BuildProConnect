import { Router } from 'express';
import { getAdminAnalytics, getAgentAnalytics, getClientAnalytics } from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/admin', authorize('admin'), getAdminAnalytics);
router.get('/agent', authorize('agent'), getAgentAnalytics);
router.get('/client', authorize('client'), getClientAnalytics);

export default router;
