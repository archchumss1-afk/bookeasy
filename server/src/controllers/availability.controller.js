import Availability from '../models/Availability.js';
import asyncHandler from '../utils/asyncHandler.js';

const sortedHours = (businessId) =>
  Availability.find({ business: businessId }).sort({ dayOfWeek: 1, startTime: 1 });

export const getAvailability = asyncHandler(async (req, res) => {
  const availability = await sortedHours(req.business._id);
  res.json({ success: true, availability });
});

// Replaces the whole weekly schedule. An empty array means "closed all week".
export const replaceAvailability = asyncHandler(async (req, res) => {
  const businessId = req.business._id;
  await Availability.deleteMany({ business: businessId });
  if (req.body.schedule.length > 0) {
    await Availability.insertMany(req.body.schedule.map((range) => ({ ...range, business: businessId })));
  }
  const availability = await sortedHours(businessId);
  res.json({ success: true, availability });
});
