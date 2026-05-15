import { body } from 'express-validator';

export const createLeadValidation = [
  body('name').trim().notEmpty().withMessage('Lead name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('phone').optional().trim(),
  body('source').optional().isIn(['website', 'referral', 'social_media', 'walk_in', 'phone', 'other']),
  body('status').optional().isIn(['new', 'interested', 'follow_up', 'closed', 'lost']),
  body('property').optional().isMongoId().withMessage('Invalid property ID'),
  body('nextFollowUp').optional().isISO8601().withMessage('Invalid date format'),
];

export const updateLeadValidation = [
  body('name').optional().trim(),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('status').optional().isIn(['new', 'interested', 'follow_up', 'closed', 'lost']),
  body('nextFollowUp').optional().isISO8601(),
];

export const addNoteValidation = [
  body('content').trim().notEmpty().withMessage('Note content is required'),
];
