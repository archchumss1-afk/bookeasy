import mongoose from 'mongoose';
import { BUSINESS_TYPES } from '../config/constants.js';

const businessSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    type: { type: String, enum: BUSINESS_TYPES, required: true },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    address: { type: String, required: true, trim: true, maxlength: 200 },
    city: { type: String, required: true, trim: true, maxlength: 60 },
    phone: { type: String, trim: true, default: '' },
    // Soft delete: bookings made later must keep pointing at a real business
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

businessSchema.index({ isActive: 1, type: 1, city: 1 });

export default mongoose.model('Business', businessSchema);
