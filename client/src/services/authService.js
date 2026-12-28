import api from './api.js';

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data; // { success, token, user }
}

export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data; // { success, token, user }
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}
