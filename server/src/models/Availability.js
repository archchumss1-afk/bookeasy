import mongoose from 'mongoose';
import { TIME_REGEX } from '../config/constants.js';

// One document = one working time range on one weekday.
// A day with a lunch break simply has two documents (e.g. 09:00-12:00 and 13:00-17:00).
const availabilitySchema = new mongoose.Schema(
  {
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 }, // 0 = Sunday ... 6 = Saturday
    startTime: { type: String, required: true, match: TIME_REGEX },
    endTime: { type: String, required: true, match: TIME_REGEX },
  },
  { timestamps: true }
);

availabilitySchema.index({ business: 1, dayOfWeek: 1 });

// Defence in depth: the API validator already checks this
availabilitySchema.pre('validate', function () {
  if (this.startTime && this.endTime && this.endTime <= this.startTime) {
    this.invalidate('endTime', 'endTime must be after startTime');
  }
});

export default mongoose.model('Availability', availabilitySchema);
