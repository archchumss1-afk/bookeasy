export const BUSINESS_TYPES = ['clinic', 'salon'];
export const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/; // 24h "HH:mm"

// Booking engine settings
export const SLOT_STEP_MINUTES = 15; // a new bookable slot starts every 15 minutes
export const MAX_BOOKING_DAYS_AHEAD = 60;
export const BOOKING_STATUSES = ['confirmed', 'cancelled'];
