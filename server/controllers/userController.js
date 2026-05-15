import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { uploadToCloudinary } from '../services/cloudinaryService.js';

// @desc    Get all users (admin)
// @route   GET /api/users
export const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, role, search, isActive } = req.query;
  const query = {};

  if (role) query.role = role;
  if (isActive !== undefined) query.isActive = isActive === 'true';
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-refreshToken')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  paginatedResponse(res, users, {
    page: Number(page),
    limit: Number(limit),
    total,
    pages: Math.ceil(total / limit),
  });
});

// @desc    Get single user
// @route   GET /api/users/:id
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-refreshToken');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  successResponse(res, user);
});

// @desc    Update own profile
// @route   PUT /api/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, bio, location, company } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (bio !== undefined) user.bio = bio;
  if (location !== undefined) user.location = location;
  if (company !== undefined) user.company = company;

  const updatedUser = await user.save();

  await ActivityLog.create({
    user: req.user._id,
    action: 'profile_updated',
    entityType: 'User',
    entityId: req.user._id,
    ipAddress: req.ip,
  });

  successResponse(res, updatedUser, 'Profile updated');
});

// @desc    Update avatar
// @route   PUT /api/users/avatar
export const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload an image');
  }

  const result = await uploadToCloudinary(req.file.buffer, 'buildproconnect/avatars');

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: result.url },
    { new: true }
  );

  successResponse(res, { avatar: user.avatar }, 'Avatar updated');
});

// @desc    Suspend user (admin)
// @route   PUT /api/users/:id/suspend
export const suspendUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot suspend admin users');
  }

  user.isActive = false;
  await user.save({ validateBeforeSave: false });

  await ActivityLog.create({
    user: req.user._id,
    action: 'user_suspended',
    entityType: 'User',
    entityId: user._id,
    details: `Suspended user: ${user.email}`,
    ipAddress: req.ip,
  });

  successResponse(res, null, 'User suspended');
});

// @desc    Activate user (admin)
// @route   PUT /api/users/:id/activate
export const activateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isActive = true;
  await user.save({ validateBeforeSave: false });

  await ActivityLog.create({
    user: req.user._id,
    action: 'user_activated',
    entityType: 'User',
    entityId: user._id,
    details: `Activated user: ${user.email}`,
    ipAddress: req.ip,
  });

  successResponse(res, null, 'User activated');
});

// @desc    Get agents list (public)
// @route   GET /api/users/agents
export const getAgents = asyncHandler(async (req, res) => {
  const agents = await User.find({ role: 'agent', isActive: true })
    .select('name email phone avatar company bio location')
    .sort({ createdAt: -1 });

  successResponse(res, agents);
});
