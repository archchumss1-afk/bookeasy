import Business from '../models/Business.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// Public routes: the business must exist and be active
export const loadActiveBusiness = asyncHandler(async (req, res, next) => {
  const business = await Business.findOne({ _id: req.params.id, isActive: true });
  if (!business) throw new ApiError(404, 'Business not found');
  req.business = business;
  next();
});

// Management routes: the logged-in user must own the business (or be an admin).
// This is "resource-level" authorization: role alone is not enough.
export const loadOwnedBusiness = asyncHandler(async (req, res, next) => {
  const business = await Business.findById(req.params.id);
  if (!business) throw new ApiError(404, 'Business not found');

  const isOwner = business.owner.equals(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You do not own this business');
  }
  req.business = business;
  next();
});
