import asyncHandler from '../middleware/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import { uploadToCloudinary, uploadMultipleToCloudinary, deleteFromCloudinary } from '../services/cloudinaryService.js';

// @desc    Upload single image
// @route   POST /api/uploads/single
export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const result = await uploadToCloudinary(req.file.buffer);
  successResponse(res, result, 'Image uploaded successfully', 201);
});

// @desc    Upload multiple images
// @route   POST /api/uploads/multiple
export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('No files uploaded');
  }

  const results = await uploadMultipleToCloudinary(req.files);
  successResponse(res, results, 'Images uploaded successfully', 201);
});

// @desc    Delete image
// @route   DELETE /api/uploads/:publicId
export const deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.params;
  await deleteFromCloudinary(publicId);
  successResponse(res, null, 'Image deleted');
});
