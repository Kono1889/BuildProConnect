import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    region: {
      type: String,
      required: [true, 'Region is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    propertyType: {
      type: String,
      required: [true, 'Property type is required'],
      enum: [
        'house',
        'apartment',
        'land',
        'commercial',
        'office',
        'warehouse',
        'townhouse',
        'villa',
      ],
    },
    status: {
      type: String,
      enum: ['available', 'sold', 'rented', 'pending', 'off-market'],
      default: 'available',
    },
    listingType: {
      type: String,
      enum: ['sale', 'rent'],
      default: 'sale',
    },
    bedrooms: {
      type: Number,
      min: 0,
      default: 0,
    },
    bathrooms: {
      type: Number,
      min: 0,
      default: 0,
    },
    squareFeet: {
      type: Number,
      min: 0,
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String },
      },
    ],
    amenities: [{ type: String, trim: true }],
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
    },
    listedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

propertySchema.index({ city: 1, region: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ propertyType: 1 });
propertySchema.index({ status: 1 });
propertySchema.index({ listedBy: 1 });
propertySchema.index({ featured: 1 });
propertySchema.index({ isApproved: 1 });
propertySchema.index({ title: 'text', description: 'text', location: 'text' });

propertySchema.virtual('inquiries', {
  ref: 'Inquiry',
  localField: '_id',
  foreignField: 'property',
});

const Property = mongoose.model('Property', propertySchema);
export default Property;
