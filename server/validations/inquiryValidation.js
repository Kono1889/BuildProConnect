import { body } from 'express-validator';

export const createInquiryValidation = [
  body('property').isMongoId().withMessage('Valid property ID is required'),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 2000 }),
];

export const respondInquiryValidation = [
  body('response').trim().notEmpty().withMessage('Response is required').isLength({ max: 2000 }),
];
