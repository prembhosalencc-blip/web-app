import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verify: () => api.get('/auth/verify'),
};

// Notes endpoints
export const notesAPI = {
  create: (data) => api.post('/notes', data),
  getAll: (search) => api.get('/notes', { params: { search } }),
  getOne: (id) => api.get(`/notes/${id}`),
  update: (id, data) => api.put(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`),
  share: (id, userId) => api.post(`/notes/${id}/share`, { userId }),
};

// Events endpoints
export const eventsAPI = {
  create: (data) => api.post('/events', data),
  getAll: (sortBy) => api.get('/events', { params: { sortBy } }),
  getUpcoming: () => api.get('/events/upcoming/list'),
  getOne: (id) => api.get(`/events/${id}`),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  complete: (id) => api.put(`/events/${id}/complete`),
  share: (id, userId) => api.post(`/events/${id}/share`, { userId }),
};

// Users endpoints
export const usersAPI = {
  getAll: () => api.get('/users'),
  search: (q) => api.get('/users/search', { params: { q } }),
  getOne: (id) => api.get(`/users/${id}`),
  updateProfile: (id, data) => api.put(`/users/${id}`, data),
};

export default api;