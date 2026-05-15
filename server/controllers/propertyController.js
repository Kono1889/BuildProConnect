import Property from '../models/Property.js';
import ActivityLog from '../models/ActivityLog.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { uploadMultipleToCloudinary, deleteMultipleFromCloudinary } from '../services/cloudinaryService.js';
import { createNotification } from '../services/notificationService.js';
import { PAGINATION_DEFAULTS } from '../utils/constants.js';

// @desc    Get properties (public, with search/filter/sort/pagination)
// @route   GET /api/properties
export const getProperties = asyncHandler(async (req, res) => {
  const {
    page = PAGINATION_DEFAULTS.PAGE,
    limit = PAGINATION_DEFAULTS.LIMIT,
    search,
    city,
    region,
    propertyType,
    status,
    listingType,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    featured,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  const query = { isApproved: true };

  if (search) {
    query.$text = { $search: search };
  }
  if (city) query.city = { $regex: city, $options: 'i' };
  if (region) query.region = region;
  if (propertyType) query.propertyType = propertyType;
  if (status) query.status = status;
  if (listingType) query.listingType = listingType;
  if (featured === 'true') query.featured = true;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (bedrooms) query.bedrooms = { $gte: Number(bedrooms) };
  if (bathrooms) query.bathrooms = { $gte: Number(bathrooms) };

  const sort = {};
  sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const total = await Property.countDocuments(query);
  const properties = await Property.find(query)
    .populate('listedBy', 'name email phone avatar')
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(Number(limit));

  paginatedResponse(res, properties, {
    page: Number(page),
    limit: Number(limit),
    total,
    pages: Math.ceil(total / limit),
  });
});

// @desc    Get single property
// @route   GET /api/properties/:id
export const getProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id)
    .populate('listedBy', 'name email phone avatar company bio');

  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  // Increment views
  property.views += 1;
  await property.save({ validateBeforeSave: false });

  successResponse(res, property);
});

// @desc    Create property (agent)
// @route   POST /api/properties
export const createProperty = asyncHandler(async (req, res) => {
  const propertyData = { ...req.body, listedBy: req.user._id };

  if (req.files && req.files.length > 0) {
    const uploadedImages = await uploadMultipleToCloudinary(req.files);
    propertyData.images = uploadedImages;
  }

  const property = await Property.create(propertyData);

  await ActivityLog.create({
    user: req.user._id,
    action: 'property_created',
    entityType: 'Property',
    entityId: property._id,
    details: `Created property: ${property.title}`,
    ipAddress: req.ip,
  });

  successResponse(res, property, 'Property created successfully', 201);
});

// @desc    Update property (agent - own only)
// @route   PUT /api/properties/:id
export const updateProperty = asyncHandler(async (req, res) => {
  let property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  if (property.listedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this property');
  }

  if (req.files && req.files.length > 0) {
    const uploadedImages = await uploadMultipleToCloudinary(req.files);
    req.body.images = [...(property.images || []), ...uploadedImages];
  }

  property = await Property.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('listedBy', 'name email phone avatar');

  await ActivityLog.create({
    user: req.user._id,
    action: 'property_updated',
    entityType: 'Property',
    entityId: property._id,
    details: `Updated property: ${property.title}`,
    ipAddress: req.ip,
  });

  successResponse(res, property, 'Property updated');
});

// @desc    Delete property
// @route   DELETE /api/properties/:id
export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  if (property.listedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this property');
  }

  // Delete images from Cloudinary
  const publicIds = property.images
    .filter((img) => img.publicId)
    .map((img) => img.publicId);
  if (publicIds.length > 0) {
    await deleteMultipleFromCloudinary(publicIds);
  }

  await property.deleteOne();

  await ActivityLog.create({
    user: req.user._id,
    action: 'property_deleted',
    entityType: 'Property',
    entityId: req.params.id,
    details: `Deleted property: ${property.title}`,
    ipAddress: req.ip,
  });

  successResponse(res, null, 'Property deleted');
});

// @desc    Approve property (admin)
// @route   PUT /api/properties/:id/approve
export const approveProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByIdAndUpdate(
    req.params.id,
    { isApproved: true },
    { new: true }
  );

  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  await createNotification({
    recipient: property.listedBy,
    type: 'property_approved',
    title: 'Property Approved',
    message: `Your property "${property.title}" has been approved and is now live.`,
    relatedEntity: property._id,
    entityModel: 'Property',
    actionUrl: `/properties/${property._id}`,
  });

  await ActivityLog.create({
    user: req.user._id,
    action: 'property_approved',
    entityType: 'Property',
    entityId: property._id,
    details: `Approved property: ${property.title}`,
    ipAddress: req.ip,
  });

  successResponse(res, property, 'Property approved');
});

// @desc    Reject property (admin)
// @route   PUT /api/properties/:id/reject
export const rejectProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByIdAndUpdate(
    req.params.id,
    { isApproved: false },
    { new: true }
  );

  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  await createNotification({
    recipient: property.listedBy,
    type: 'property_rejected',
    title: 'Property Rejected',
    message: `Your property "${property.title}" was not approved. ${req.body.reason || ''}`,
    relatedEntity: property._id,
    entityModel: 'Property',
  });

  successResponse(res, property, 'Property rejected');
});

// @desc    Get featured properties
// @route   GET /api/properties/featured
export const getFeaturedProperties = asyncHandler(async (req, res) => {
  const properties = await Property.find({ featured: true, isApproved: true, status: 'available' })
    .populate('listedBy', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(8);

  successResponse(res, properties);
});

// @desc    Get agent's own properties
// @route   GET /api/properties/my-listings
export const getMyProperties = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const query = { listedBy: req.user._id };
  if (status) query.status = status;

  const total = await Property.countDocuments(query);
  const properties = await Property.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  paginatedResponse(res, properties, {
    page: Number(page),
    limit: Number(limit),
    total,
    pages: Math.ceil(total / limit),
  });
});

// @desc    Get all properties for admin (includes unapproved)
// @route   GET /api/properties/admin/all
export const getAllPropertiesAdmin = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, isApproved, search } = req.query;
  const query = {};

  if (isApproved !== undefined) query.isApproved = isApproved === 'true';
  if (search) query.$text = { $search: search };

  const total = await Property.countDocuments(query);
  const properties = await Property.find(query)
    .populate('listedBy', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  paginatedResponse(res, properties, {
    page: Number(page),
    limit: Number(limit),
    total,
    pages: Math.ceil(total / limit),
  });
});
