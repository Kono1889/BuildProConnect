import Favorite from '../models/Favorite.js';
import ActivityLog from '../models/ActivityLog.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';

// @desc    Toggle favorite
// @route   POST /api/favorites/:propertyId
export const toggleFavorite = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;
  const existing = await Favorite.findOne({ user: req.user._id, property: propertyId });

  if (existing) {
    await existing.deleteOne();
    await ActivityLog.create({
      user: req.user._id,
      action: 'favorite_removed',
      entityType: 'Favorite',
      entityId: existing._id,
      ipAddress: req.ip,
    });
    return successResponse(res, { isFavorited: false }, 'Removed from favorites');
  }

  const favorite = await Favorite.create({ user: req.user._id, property: propertyId });
  await ActivityLog.create({
    user: req.user._id,
    action: 'favorite_added',
    entityType: 'Favorite',
    entityId: favorite._id,
    ipAddress: req.ip,
  });

  successResponse(res, { isFavorited: true }, 'Added to favorites', 201);
});

// @desc    Get user's favorites
// @route   GET /api/favorites
export const getFavorites = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12 } = req.query;

  const total = await Favorite.countDocuments({ user: req.user._id });
  const favorites = await Favorite.find({ user: req.user._id })
    .populate({
      path: 'property',
      populate: { path: 'listedBy', select: 'name avatar' },
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  paginatedResponse(res, favorites, {
    page: Number(page),
    limit: Number(limit),
    total,
    pages: Math.ceil(total / limit),
  });
});

// @desc    Check if property is favorited
// @route   GET /api/favorites/check/:propertyId
export const checkFavorite = asyncHandler(async (req, res) => {
  const favorite = await Favorite.findOne({
    user: req.user._id,
    property: req.params.propertyId,
  });
  successResponse(res, { isFavorited: !!favorite });
});
