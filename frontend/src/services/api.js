import axios from 'axios';
import { auth } from './firebase.js';

/**
 * API Service Layer
 * Centralized Axios instance with Firebase auth token injection
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Interceptor to attach Firebase ID token to every request
 */
api.interceptors.request.use(
  async (config) => {
    try {
      const user = auth.currentUser;
      if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Auth API
 */
export const authAPI = {
  getMe: () => api.get('/api/auth/me'),
};

/**
 * Workers API
 */
export const workersAPI = {
  createOrUpdateProfile: (data) => api.post('/api/workers/profile', data),
  search: (params) => api.get('/api/workers/search', { params }),
  getById: (id) => api.get(`/api/workers/${id}`),
};

/**
 * Jobs API
 */
export const jobsAPI = {
  create: (data) => api.post('/api/jobs/create', data),
  complete: (id) => api.post(`/api/jobs/${id}/complete`),
  dispute: (id) => api.post(`/api/jobs/${id}/dispute`),
};

/**
 * Vouches API
 */
export const vouchesAPI = {
  create: (data) => api.post('/api/vouches/create', data),
};

/**
 * Referrals API
 */
export const referralsAPI = {
  create: (data) => api.post('/api/referrals/create', data),
  accept: (id) => api.post(`/api/referrals/${id}/accept`),
};

export default api;

