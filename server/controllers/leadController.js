import Lead from '../models/Lead.js';
import ActivityLog from '../models/ActivityLog.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';

// @desc    Get leads (agent's own leads)
// @route   GET /api/leads
export const getLeads = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
  const query = { assignedTo: req.user._id };

  if (status) query.status = status;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const sort = {};
  sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const total = await Lead.countDocuments(query);
  const leads = await Lead.find(query)
    .populate('property', 'title price images')
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(Number(limit));

  paginatedResponse(res, leads, {
    page: Number(page),
    limit: Number(limit),
    total,
    pages: Math.ceil(total / limit),
  });
});

// @desc    Get single lead
// @route   GET /api/leads/:id
export const getLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, assignedTo: req.user._id })
    .populate('property', 'title price images location')
    .populate('notes.createdBy', 'name');

  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  successResponse(res, lead);
});

// @desc    Create lead
// @route   POST /api/leads
export const createLead = asyncHandler(async (req, res) => {
  const leadData = { ...req.body, assignedTo: req.user._id };
  const lead = await Lead.create(leadData);

  await ActivityLog.create({
    user: req.user._id,
    action: 'lead_created',
    entityType: 'Lead',
    entityId: lead._id,
    details: `Created lead: ${lead.name}`,
    ipAddress: req.ip,
  });

  successResponse(res, lead, 'Lead created', 201);
});

// @desc    Update lead
// @route   PUT /api/leads/:id
export const updateLead = asyncHandler(async (req, res) => {
  let lead = await Lead.findOne({ _id: req.params.id, assignedTo: req.user._id });

  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  const oldStatus = lead.status;
  lead = await Lead.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (oldStatus !== lead.status) {
    await ActivityLog.create({
      user: req.user._id,
      action: 'lead_status_changed',
      entityType: 'Lead',
      entityId: lead._id,
      details: `Lead status: ${oldStatus} → ${lead.status}`,
      ipAddress: req.ip,
    });

    if (lead.status === 'closed') {
      lead.convertedAt = new Date();
      await lead.save({ validateBeforeSave: false });
    }
  } else {
    await ActivityLog.create({
      user: req.user._id,
      action: 'lead_updated',
      entityType: 'Lead',
      entityId: lead._id,
      ipAddress: req.ip,
    });
  }

  successResponse(res, lead, 'Lead updated');
});

// @desc    Delete lead
// @route   DELETE /api/leads/:id
export const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, assignedTo: req.user._id });

  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  await lead.deleteOne();
  successResponse(res, null, 'Lead deleted');
});

// @desc    Add note to lead
// @route   POST /api/leads/:id/notes
export const addNote = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, assignedTo: req.user._id });

  if (!lead) {
    res.status(404);
    throw new Error('Lead not found');
  }

  lead.notes.push({
    content: req.body.content,
    createdBy: req.user._id,
  });
  lead.lastContacted = new Date();
  await lead.save();

  successResponse(res, lead, 'Note added');
});

// @desc    Get lead pipeline stats
// @route   GET /api/leads/pipeline/stats
export const getLeadPipelineStats = asyncHandler(async (req, res) => {
  const stats = await Lead.aggregate([
    { $match: { assignedTo: req.user._id } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const pipeline = {
    new: 0,
    interested: 0,
    follow_up: 0,
    closed: 0,
    lost: 0,
  };

  stats.forEach((s) => {
    pipeline[s._id] = s.count;
  });

  successResponse(res, pipeline);
});
