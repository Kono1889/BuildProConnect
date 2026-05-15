import { Router } from 'express';
import { createInquiry, getAgentInquiries, getClientInquiries, respondToInquiry, closeInquiry } from '../controllers/inquiryController.js';
import { protect, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { createInquiryValidation, respondInquiryValidation } from '../validations/inquiryValidation.js';

const router = Router();

router.use(protect);

router.post('/', authorize('client'), validate(createInquiryValidation), createInquiry);
router.get('/agent', authorize('agent'), getAgentInquiries);
router.get('/client', authorize('client'), getClientInquiries);
router.put('/:id/respond', authorize('agent'), validate(respondInquiryValidation), respondToInquiry);
router.put('/:id/close', closeInquiry);

export default router;
