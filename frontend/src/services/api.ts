import axios from 'axios';

const rawBase = import.meta.env.VITE_API_URL || '';
const baseURL = rawBase ? `${rawBase.replace(/\/$/, '')}/api` : '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});


api.interceptors.request.use((reqConfig) => {
  const token = localStorage.getItem('projecthub_token');
  if (token) {
    reqConfig.headers.Authorization = `Bearer ${token}`;
  }
  return reqConfig;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token on 401
      localStorage.removeItem('projecthub_token');
      localStorage.removeItem('projecthub_user');
      // If not already on a login page, we can redirect or trigger auth event
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.dispatchEvent(new Event('projecthub:auth_expired'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
