import axios from 'axios';
import { getToken } from './tokenStorage.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

// AuthContext registers what should happen when the server says "your token is no good"
let onUnauthorized = null;
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isCredentialAttempt = url.startsWith('/auth/login') || url.startsWith('/auth/register');
    // A 401 on a normal request means the token expired or is invalid: log the user out
    if (error.response?.status === 401 && getToken() && !isCredentialAttempt) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

export default api;
