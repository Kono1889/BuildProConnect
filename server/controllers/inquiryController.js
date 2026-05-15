import Inquiry from '../models/Inquiry.js';
import Property from '../models/Property.js';
import ActivityLog from '../models/ActivityLog.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { createNotification } from '../services/notificationService.js';
import { sendInquiryNotificationEmail } from '../services/emailService.js';

// @desc    Create inquiry (client)
// @route   POST /api/inquiries
export const createInquiry = asyncHandler(async (req, res) => {
  const { property: propertyId, message } = req.body;

  const property = await Property.findById(propertyId).populate('listedBy', 'name email');
  if (!property) {
    res.status(404);
    throw new Error('Property not found');
  }

  const inquiry = await Inquiry.create({
    property: propertyId,
    client: req.user._id,
    agent: property.listedBy._id,
    message,
  });

  // Notify agent
  await createNotification({
    recipient: property.listedBy._id,
    type: 'inquiry',
    title: 'New Inquiry',
    message: `${req.user.name} inquired about "${property.title}"`,
    relatedEntity: inquiry._id,
    entityModel: 'Inquiry',
    actionUrl: '/dashboard/inquiries',
  });

  // Send email notification
  try {
    await sendInquiryNotificationEmail(
      property.listedBy.email,
      req.user.name,
      property.title
    );
  } catch {
    // Non-blocking
  }

  await ActivityLog.create({
    user: req.user._id,
    action: 'inquiry_sent',
    entityType: 'Inquiry',
    entityId: inquiry._id,
    details: `Inquiry on: ${property.title}`,
    ipAddress: req.ip,
  });

  successResponse(res, inquiry, 'Inquiry sent successfully', 201);
});

// @desc    Get inquiries for agent
// @route   GET /api/inquiries/agent
export const getAgentInquiries = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const query = { agent: req.user._id };
  if (status) query.status = status;

  const total = await Inquiry.countDocuments(query);
  const inquiries = await Inquiry.find(query)
    .populate('property', 'title images price')
    .populate('client', 'name email phone avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  paginatedResponse(res, inquiries, {
    page: Number(page),
    limit: Number(limit),
    total,
    pages: Math.ceil(total / limit),
  });
});

// @desc    Get inquiries for client
// @route   GET /api/inquiries/client
export const getClientInquiries = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const query = { client: req.user._id };

  const total = await Inquiry.countDocuments(query);
  const inquiries = await Inquiry.find(query)
    .populate('property', 'title images price')
    .populate('agent', 'name email phone avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  paginatedResponse(res, inquiries, {
    page: Number(page),
    limit: Number(limit),
    total,
    pages: Math.ceil(total / limit),
  });
});

// @desc    Respond to inquiry (agent)
// @route   PUT /api/inquiries/:id/respond
export const respondToInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findOne({ _id: req.params.id, agent: req.user._id });

  if (!inquiry) {
    res.status(404);
    throw new Error('Inquiry not found');
  }

  inquiry.response = req.body.response;
  inquiry.status = 'responded';
  inquiry.respondedAt = new Date();
  await inquiry.save();

  await createNotification({
    recipient: inquiry.client,
    type: 'new_message',
    title: 'Inquiry Response',
    message: `An agent has responded to your inquiry`,
    relatedEntity: inquiry._id,
    entityModel: 'Inquiry',
  });

  await ActivityLog.create({
    user: req.user._id,
    action: 'inquiry_responded',
    entityType: 'Inquiry',
    entityId: inquiry._id,
    ipAddress: req.ip,
  });

  successResponse(res, inquiry, 'Response sent');
});

// @desc    Close inquiry
// @route   PUT /api/inquiries/:id/close
export const closeInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findOneAndUpdate(
    {
      _id: req.params.id,
      $or: [{ agent: req.user._id }, { client: req.user._id }],
    },
    { status: 'closed' },
    { new: true }
  );

  if (!inquiry) {
    res.status(404);
    throw new Error('Inquiry not found');
  }

  successResponse(res, inquiry, 'Inquiry closed');
});
