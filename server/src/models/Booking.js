import mongoose from 'mongoose';
import { TIME_REGEX, BOOKING_STATUSES } from '../config/constants.js';

const bookingSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },

    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // business-local date
    startTime: { type: String, required: true, match: TIME_REGEX },
    endTime: { type: String, required: true, match: TIME_REGEX },

    // Snapshot of the service at booking time, so later edits don't rewrite history
    serviceName: { type: String, required: true },
    durationMinutes: { type: Number, required: true },
    price: { type: Number, required: true },

    status: { type: String, enum: BOOKING_STATUSES, default: 'confirmed' },
    cancelledAt: Date,
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Every minute of the day this booking occupies, e.g. 09:00-09:45 -> [540 ... 584].
    // Used only by the unique index below. Hidden from queries and API responses.
    occupied: { type: [Number], select: false },
  },
  { timestamps: true }
);

// THE double-booking guard.
// A unique index on an array field is "multikey": MongoDB makes one index entry per
// array element, so two confirmed bookings can never share the same minute of the same
// day at the same business. Even two requests arriving at the exact same millisecond
// cannot both succeed. Cancelled bookings are excluded (partial index), so their time
// becomes bookable again.
bookingSchema.index(
  { business: 1, date: 1, occupied: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } }
);
bookingSchema.index({ customer: 1, date: -1 });
bookingSchema.index({ business: 1, date: 1, status: 1 });

bookingSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.occupied;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Booking', bookingSchema);
