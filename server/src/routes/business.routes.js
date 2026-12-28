import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { validateObjectIdParam } from '../middleware/params.js';
import { loadActiveBusiness, loadOwnedBusiness } from '../middleware/business.js';
import {
  createBusinessSchema,
  updateBusinessSchema,
  listBusinessesQuery,
} from '../validators/business.validators.js';
import { slotsQuery } from '../validators/booking.validators.js';
import { createServiceSchema, updateServiceSchema } from '../validators/service.validators.js';
import { availabilitySchema } from '../validators/availability.validators.js';
import {
  createBusiness,
  listBusinesses,
  getMyBusinesses,
  getBusiness,
  updateBusiness,
  deactivateBusiness,
} from '../controllers/business.controller.js';
import {
  listServices,
  createService,
  updateService,
  deleteService,
} from '../controllers/service.controller.js';
import { getAvailability, replaceAvailability } from '../controllers/availability.controller.js';
import { getSlots } from '../controllers/booking.controller.js';

const router = Router();

// Any :id / :serviceId in a path is checked to be a valid ObjectId first
router.param('id', validateObjectIdParam);
router.param('serviceId', validateObjectIdParam);

// Providers (and admins) who own the business in the URL
const ownerOnly = [protect, authorize('provider', 'admin'), loadOwnedBusiness];

// ---- Businesses ----
router.get('/', validate(listBusinessesQuery, 'query'), listBusinesses);
router.post('/', protect, authorize('provider'), validate(createBusinessSchema), createBusiness);
router.get('/mine', protect, authorize('provider'), getMyBusinesses); // must stay above '/:id'
router.get('/:id', loadActiveBusiness, getBusiness);
router.put('/:id', ...ownerOnly, validate(updateBusinessSchema), updateBusiness);
router.delete('/:id', ...ownerOnly, deactivateBusiness);

// ---- Services ----
router.get('/:id/services', loadActiveBusiness, listServices);
router.post('/:id/services', ...ownerOnly, validate(createServiceSchema), createService);
router.put('/:id/services/:serviceId', ...ownerOnly, validate(updateServiceSchema), updateService);
router.delete('/:id/services/:serviceId', ...ownerOnly, deleteService);

// ---- Availability (weekly working hours) ----
router.get('/:id/availability', loadActiveBusiness, getAvailability);
router.put('/:id/availability', ...ownerOnly, validate(availabilitySchema), replaceAvailability);

// ---- Bookable time slots for one service on one date ----
router.get('/:id/slots', loadActiveBusiness, validate(slotsQuery, 'query'), getSlots);

export default router;
