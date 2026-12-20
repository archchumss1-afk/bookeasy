import Service from '../models/Service.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listServices = asyncHandler(async (req, res) => {
  const services = await Service.find({ business: req.business._id, isActive: true }).sort({ name: 1 });
  res.json({ success: true, services });
});

export const createService = asyncHandler(async (req, res) => {
  const service = await Service.create({ ...req.body, business: req.business._id });
  res.status(201).json({ success: true, service });
});

// Always filter by BOTH service id and business id, so a provider can't edit
// a service that belongs to someone else's business.
async function findServiceOr404(req) {
  const service = await Service.findOne({ _id: req.params.serviceId, business: req.business._id });
  if (!service) throw new ApiError(404, 'Service not found');
  return service;
}

export const updateService = asyncHandler(async (req, res) => {
  const service = await findServiceOr404(req);
  service.set(req.body);
  await service.save();
  res.json({ success: true, service });
});

export const deleteService = asyncHandler(async (req, res) => {
  const service = await findServiceOr404(req);
  service.isActive = false; // soft delete keeps old bookings valid
  await service.save();
  res.json({ success: true, message: 'Service removed' });
});
