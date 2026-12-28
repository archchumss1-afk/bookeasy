import { SLOT_STEP_MINUTES, MAX_BOOKING_DAYS_AHEAD } from '../config/constants.js';
import { toMinutes, toHHmm, addDays } from './time.js';

/**
 * Pure function (no database): works out which start times are bookable.
 *
 * ranges          working hours that day, e.g. [{ startTime: '09:00', endTime: '12:00' }]
 * durationMinutes length of the chosen service
 * booked          confirmed bookings that day, e.g. [{ startTime: '10:00', endTime: '10:45' }]
 * now             { date: 'YYYY-MM-DD', minutes } on the business's clock
 */
export function generateSlots({
  date,
  ranges,
  durationMinutes,
  booked,
  now,
  step = SLOT_STEP_MINUTES,
  maxDaysAhead = MAX_BOOKING_DAYS_AHEAD,
}) {
  if (date < now.date || date > addDays(now.date, maxDaysAhead)) return [];

  const bookedMinutes = booked.map((b) => ({ start: toMinutes(b.startTime), end: toMinutes(b.endTime) }));
  const slots = [];

  for (const range of ranges) {
    const rangeStart = toMinutes(range.startTime);
    const rangeEnd = toMinutes(range.endTime);

    for (let start = rangeStart; start + durationMinutes <= rangeEnd; start += step) {
      const end = start + durationMinutes;

      if (date === now.date && start <= now.minutes) continue; // already passed today

      // Two time ranges overlap when each one starts before the other ends
      const clashes = bookedMinutes.some((b) => start < b.end && end > b.start);
      if (!clashes) slots.push({ startTime: toHHmm(start), endTime: toHHmm(end) });
    }
  }

  return slots.sort((a, b) => a.startTime.localeCompare(b.startTime));
}
