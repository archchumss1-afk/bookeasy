import Availability from '../models/Availability.js';
import Booking from '../models/Booking.js';
import { generateSlots } from '../utils/slots.js';
import { dayOfWeekFor, getLocalNow } from '../utils/time.js';

// Loads the data from MongoDB, then lets the pure function do the thinking.
// Used by BOTH the "list slots" endpoint and the "create booking" endpoint,
// so what the customer sees and what the server accepts can never disagree.
export async function findAvailableSlots({ businessId, service, date }) {
  const [ranges, booked] = await Promise.all([
    Availability.find({ business: businessId, dayOfWeek: dayOfWeekFor(date) }),
    Booking.find({ business: businessId, date, status: 'confirmed' }).select('startTime endTime'),
  ]);

  return generateSlots({
    date,
    ranges,
    durationMinutes: service.durationMinutes,
    booked,
    now: getLocalNow(),
  });
}
