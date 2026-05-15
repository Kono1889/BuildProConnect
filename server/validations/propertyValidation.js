import { body } from 'express-validator';

export const createPropertyValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 5000 }),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('region').trim().notEmpty().withMessage('Region is required'),
  body('price').isNumeric().withMessage('Price must be a number').custom((v) => v >= 0),
  body('propertyType')
    .isIn(['house', 'apartment', 'land', 'commercial', 'office', 'warehouse', 'townhouse', 'villa'])
    .withMessage('Invalid property type'),
  body('listingType').optional().isIn(['sale', 'rent']),
  body('bedrooms').optional().isInt({ min: 0 }),
  body('bathrooms').optional().isInt({ min: 0 }),
  body('squareFeet').optional().isNumeric(),
  body('amenities').optional().isArray(),
];

export const updatePropertyValidation = [
  body('title').optional().trim().isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 5000 }),
  body('price').optional().isNumeric().custom((v) => v >= 0),
  body('status').optional().isIn(['available', 'sold', 'rented', 'pending', 'off-market']),
  body('propertyType')
    .optional()
    .isIn(['house', 'apartment', 'land', 'commercial', 'office', 'warehouse', 'townhouse', 'villa']),
];
