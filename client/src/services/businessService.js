import api from './api.js';

// Only sends filters that have a value, so the URL stays clean
export async function listBusinesses({ search, type, city, page = 1, limit = 8 } = {}, signal) {
  const params = { page, limit };
  if (search) params.search = search;
  if (type) params.type = type;
  if (city) params.city = city;
  const { data } = await api.get('/businesses', { params, signal });
  return data; // { businesses, pagination: { page, limit, total, pages } }
}

export async function getBusiness(id, signal) {
  const { data } = await api.get(`/businesses/${id}`, { signal });
  return data; // { business, services, availability }
}
