import Business from '../models/Business.js';
import Service from '../models/Service.js';
import Availability from '../models/Availability.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';

export const createBusiness = asyncHandler(async (req, res) => {
  // owner always comes from the token, never from the request body
  const business = await Business.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ success: true, business });
});

export const listBusinesses = asyncHandler(async (req, res) => {
  const { search, type, city, page, limit } = req.validated.query;

  const filter = { isActive: true };
  if (type) filter.type = type;
  if (city) filter.city = new RegExp(`^${escapeRegex(city)}$`, 'i');
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { description: rx }];
  }

  const [businesses, total] = await Promise.all([
    Business.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Business.countDocuments(filter),
  ]);

  res.json({
    success: true,
    businesses,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getMyBusinesses = asyncHandler(async (req, res) => {
  const businesses = await Business.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, businesses });
});

// Detail page: business + its active services + weekly hours in one request
export const getBusiness = asyncHandler(async (req, res) => {
  const [services, availability] = await Promise.all([
    Service.find({ business: req.business._id, isActive: true }).sort({ name: 1 }),
    Availability.find({ business: req.business._id }).sort({ dayOfWeek: 1, startTime: 1 }),
  ]);
  res.json({ success: true, business: req.business, services, availability });
});

export const updateBusiness = asyncHandler(async (req, res) => {
  req.business.set(req.body);
  await req.business.save(); // runs schema validators again
  res.json({ success: true, business: req.business });
});

export const deactivateBusiness = asyncHandler(async (req, res) => {
  req.business.isActive = false;
  await req.business.save();
  res.json({ success: true, message: 'Business deactivated' });
});
