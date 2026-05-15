import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  content: { type: String, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Lead name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Lead email is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    source: {
      type: String,
      enum: ['website', 'referral', 'social_media', 'walk_in', 'phone', 'other'],
      default: 'website',
    },
    status: {
      type: String,
      enum: ['new', 'interested', 'follow_up', 'closed', 'lost'],
      default: 'new',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
    },
    notes: [noteSchema],
    nextFollowUp: {
      type: Date,
    },
    budget: {
      min: { type: Number },
      max: { type: Number },
    },
    preferredLocation: {
      type: String,
      trim: true,
    },
    preferredPropertyType: {
      type: String,
      enum: ['house', 'apartment', 'land', 'commercial', 'office', 'warehouse', 'townhouse', 'villa', ''],
    },
    lastContacted: Date,
    convertedAt: Date,
  },
  {
    timestamps: true,
  }
);

leadSchema.index({ assignedTo: 1 });
leadSchema.index({ status: 1 });
leadSchema.index({ nextFollowUp: 1 });
leadSchema.index({ createdAt: -1 });

const Lead = mongoose.model('Lead', leadSchema);
export default Lead;
