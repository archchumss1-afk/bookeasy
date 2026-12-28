import { z } from 'zod';
import { TIME_REGEX, BOOKING_STATUSES } from '../config/constants.js';
import { isRealDate } from '../utils/time.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use format YYYY-MM-DD')
  .refine(isRealDate, 'Not a real calendar date');

export const createBookingSchema = z.object({
  businessId: objectId,
  serviceId: objectId,
  date,
  startTime: z.string().regex(TIME_REGEX, 'Use 24h format HH:mm'),
});

export const slotsQuery = z.object({
  date,
  serviceId: objectId,
});

export const myBookingsQuery = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
});
