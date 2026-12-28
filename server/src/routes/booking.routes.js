import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { validateObjectIdParam } from '../middleware/params.js';
import { createBookingSchema, myBookingsQuery } from '../validators/booking.validators.js';
import { createBooking, listMyBookings, cancelBooking } from '../controllers/booking.controller.js';

const router = Router();
router.param('id', validateObjectIdParam);

router.post('/', protect, authorize('customer'), validate(createBookingSchema), createBooking);
router.get('/me', protect, authorize('customer'), validate(myBookingsQuery, 'query'), listMyBookings);
router.patch('/:id/cancel', protect, cancelBooking); // permission is checked inside the controller

export default router;
