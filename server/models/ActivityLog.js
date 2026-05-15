import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'login',
        'logout',
        'register',
        'property_created',
        'property_updated',
        'property_deleted',
        'property_approved',
        'lead_created',
        'lead_updated',
        'lead_status_changed',
        'inquiry_sent',
        'inquiry_responded',
        'profile_updated',
        'user_suspended',
        'user_activated',
        'favorite_added',
        'favorite_removed',
      ],
    },
    entityType: {
      type: String,
      enum: ['User', 'Property', 'Lead', 'Inquiry', 'Favorite'],
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    details: {
      type: String,
      maxlength: 500,
    },
    ipAddress: String,
  },
  {
    timestamps: true,
  }
);

activityLogSchema.index({ user: 1 });
activityLogSchema.index({ action: 1 });
activityLogSchema.index({ createdAt: -1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
