import mongoose from 'mongoose';
import User from '../models/User.js';
import Property from '../models/Property.js';
import Lead from '../models/Lead.js';
import Inquiry from '../models/Inquiry.js';
import ActivityLog from '../models/ActivityLog.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';

// @desc    Get admin dashboard analytics
// @route   GET /api/analytics/admin
export const getAdminAnalytics = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalAgents,
    totalClients,
    totalProperties,
    approvedProperties,
    pendingProperties,
    totalLeads,
    totalInquiries,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'agent' }),
    User.countDocuments({ role: 'client' }),
    Property.countDocuments(),
    Property.countDocuments({ isApproved: true }),
    Property.countDocuments({ isApproved: false }),
    Lead.countDocuments(),
    Inquiry.countDocuments(),
  ]);

  // Monthly registrations (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyRegistrations = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          month: { $month: '$createdAt' },
          year: { $year: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Property stats by type
  const propertyByType = await Property.aggregate([
    { $group: { _id: '$propertyType', count: { $sum: 1 } } },
  ]);

  // Recent activity
  const recentActivity = await ActivityLog.find()
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

  successResponse(res, {
    overview: {
      totalUsers,
      totalAgents,
      totalClients,
      totalProperties,
      approvedProperties,
      pendingProperties,
      totalLeads,
      totalInquiries,
    },
    monthlyRegistrations,
    propertyByType,
    recentActivity,
  });
});

// @desc    Get agent dashboard analytics
// @route   GET /api/analytics/agent
export const getAgentAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    totalProperties,
    activeListings,
    totalLeads,
    totalInquiries,
    pendingInquiries,
  ] = await Promise.all([
    Property.countDocuments({ listedBy: userId }),
    Property.countDocuments({ listedBy: userId, status: 'available', isApproved: true }),
    Lead.countDocuments({ assignedTo: userId }),
    Inquiry.countDocuments({ agent: userId }),
    Inquiry.countDocuments({ agent: userId, status: 'pending' }),
  ]);

  // Total property views
  const viewsResult = await Property.aggregate([
    { $match: { listedBy: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: null, totalViews: { $sum: '$views' } } },
  ]);
  const totalViews = viewsResult[0]?.totalViews || 0;

  // Lead pipeline
  const leadPipeline = await Lead.aggregate([
    { $match: { assignedTo: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  // Monthly inquiries (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyInquiries = await Inquiry.aggregate([
    {
      $match: {
        agent: new mongoose.Types.ObjectId(userId),
        createdAt: { $gte: sixMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          month: { $month: '$createdAt' },
          year: { $year: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Upcoming follow-ups
  const upcomingFollowUps = await Lead.find({
    assignedTo: userId,
    nextFollowUp: { $gte: new Date() },
    status: { $nin: ['closed', 'lost'] },
  })
    .sort({ nextFollowUp: 1 })
    .limit(5);

  successResponse(res, {
    overview: {
      totalProperties,
      activeListings,
      totalLeads,
      totalInquiries,
      pendingInquiries,
      totalViews,
    },
    leadPipeline,
    monthlyInquiries,
    upcomingFollowUps,
  });
});

// @desc    Get client dashboard analytics
// @route   GET /api/analytics/client
export const getClientAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [totalInquiries, pendingInquiries, respondedInquiries] = await Promise.all([
    Inquiry.countDocuments({ client: userId }),
    Inquiry.countDocuments({ client: userId, status: 'pending' }),
    Inquiry.countDocuments({ client: userId, status: 'responded' }),
  ]);

  const recentInquiries = await Inquiry.find({ client: userId })
    .populate('property', 'title images price')
    .populate('agent', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(5);

  successResponse(res, {
    overview: { totalInquiries, pendingInquiries, respondedInquiries },
    recentInquiries,
  });
});
