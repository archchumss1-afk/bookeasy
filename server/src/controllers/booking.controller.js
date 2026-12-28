import Booking from '../models/Booking.js';
import Business from '../models/Business.js';
import Service from '../models/Service.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { findAvailableSlots } from '../services/slot.service.js';
import { addDays, getLocalNow, toMinutes } from '../utils/time.js';
import { MAX_BOOKING_DAYS_AHEAD } from '../config/constants.js';

// GET /api/businesses/:id/slots?date=YYYY-MM-DD&serviceId=...   (public)
export const getSlots = asyncHandler(async (req, res) => {
  const { date, serviceId } = req.validated.query;

  const service = await Service.findOne({ _id: serviceId, business: req.business._id, isActive: true });
  if (!service) throw new ApiError(404, 'Service not found');

  const slots = await findAvailableSlots({ businessId: req.business._id, service, date });
  res.json({
    success: true,
    date,
    service: {
      _id: service._id,
      name: service.name,
      durationMinutes: service.durationMinutes,
      price: service.price,
    },
    slots,
  });
});

// POST /api/bookings   (customer)
export const createBooking = asyncHandler(async (req, res) => {
  const { businessId, serviceId, date, startTime } = req.body;

  const now = getLocalNow();
  if (date < now.date) throw new ApiError(400, 'You cannot book a date in the past');
  if (date > addDays(now.date, MAX_BOOKING_DAYS_AHEAD)) {
    throw new ApiError(400, `Bookings open up to ${MAX_BOOKING_DAYS_AHEAD} days ahead`);
  }

  const business = await Business.findOne({ _id: businessId, isActive: true });
  if (!business) throw new ApiError(404, 'Business not found');

  const service = await Service.findOne({ _id: serviceId, business: business._id, isActive: true });
  if (!service) throw new ApiError(404, 'Service not found');

  // Friendly check: is this start time one of the genuinely free slots?
  const slots = await findAvailableSlots({ businessId: business._id, service, date });
  const slot = slots.find((s) => s.startTime === startTime);
  if (!slot) throw new ApiError(409, 'This time slot is not available');

  // The check above can be outdated a millisecond later (someone else may book
  // at the same moment). The unique index in the Booking model is the final guard.
  const startMinute = toMinutes(slot.startTime);
  try {
    const booking = await Booking.create({
      customer: req.user._id,
      business: business._id,
      service: service._id,
      date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      serviceName: service.name,
      durationMinutes: service.durationMinutes,
      price: service.price,
      occupied: Array.from({ length: service.durationMinutes }, (_, i) => startMinute + i),
    });
    res.status(201).json({ success: true, booking });
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, 'Sorry, this slot was just booked by someone else. Please pick another time.');
    }
    throw err;
  }
});

// GET /api/bookings/me   (customer)
export const listMyBookings = asyncHandler(async (req, res) => {
  const filter = { customer: req.user._id };
  const { status } = req.validated.query;
  if (status) filter.status = status;

  const bookings = await Booking.find(filter)
    .populate('business', 'name type address city phone')
    .sort({ date: -1, startTime: -1 });

  res.json({ success: true, bookings });
});

// PATCH /api/bookings/:id/cancel   (the customer, the business owner, or an admin)
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('business', 'owner');
  if (!booking) throw new ApiError(404, 'Booking not found');

  const user = req.user;
  const allowed =
    user.role === 'admin' ||
    booking.customer.equals(user._id) ||
    Boolean(booking.business?.owner?.equals(user._id));
  if (!allowed) throw new ApiError(403, 'You cannot cancel this booking');

  if (booking.status !== 'confirmed') throw new ApiError(409, 'This booking is already cancelled');

  const now = getLocalNow();
  const started =
    booking.date < now.date || (booking.date === now.date && toMinutes(booking.startTime) <= now.minutes);
  if (started) throw new ApiError(400, 'This booking has already started or passed and cannot be cancelled');

  // Atomic: only flips a booking that is still "confirmed". Freeing `occupied`
  // makes the time bookable again.
  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'confirmed' },
    { $set: { status: 'cancelled', cancelledAt: new Date(), cancelledBy: user._id, occupied: [] } },
    { new: true }
  );
  if (!cancelled) throw new ApiError(409, 'This booking is already cancelled');

  res.json({ success: true, booking: cancelled });
});
