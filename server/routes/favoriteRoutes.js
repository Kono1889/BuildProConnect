import { Router } from 'express';
import { toggleFavorite, getFavorites, checkFavorite } from '../controllers/favoriteController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', getFavorites);
router.post('/:propertyId', toggleFavorite);
router.get('/check/:propertyId', checkFavorite);

export default router;
