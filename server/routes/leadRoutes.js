import { Router } from 'express';
import { getLeads, getLead, createLead, updateLead, deleteLead, addNote, getLeadPipelineStats } from '../controllers/leadController.js';
import { protect, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { createLeadValidation, updateLeadValidation, addNoteValidation } from '../validations/leadValidation.js';

const router = Router();

router.use(protect, authorize('agent', 'admin'));

router.get('/pipeline/stats', getLeadPipelineStats);
router.get('/', getLeads);
router.get('/:id', getLead);
router.post('/', validate(createLeadValidation), createLead);
router.put('/:id', validate(updateLeadValidation), updateLead);
router.delete('/:id', deleteLead);
router.post('/:id/notes', validate(addNoteValidation), addNote);

export default router;
