import api from './api.js';

export async function getSlots(businessId, { date, serviceId }, signal) {
  const { data } = await api.get(`/businesses/${businessId}/slots`, { params: { date, serviceId }, signal });
  return data; // { date, service, slots: [{ startTime, endTime }] }
}

export async function createBooking({ businessId, serviceId, date, startTime }) {
  const { data } = await api.post('/bookings', { businessId, serviceId, date, startTime });
  return data; // { booking }
}

export async function listMyBookings(signal) {
  const { data } = await api.get('/bookings/me', { signal });
  return data; // { bookings }
}

export async function cancelBooking(id) {
  const { data } = await api.patch(`/bookings/${id}/cancel`);
  return data; // { booking }
}
