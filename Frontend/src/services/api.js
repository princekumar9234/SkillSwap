import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

export const getStoredToken = () =>
  localStorage.getItem('skillswap_token') || sessionStorage.getItem('skillswap_token');

export const clearStoredToken = () => {
  localStorage.removeItem('skillswap_token');
  sessionStorage.removeItem('skillswap_token');
};

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMsg = error.response?.data?.message;
    if (serverMsg) {
      error.userMessage = serverMsg;
    } else if (error.code === 'ECONNABORTED') {
      error.userMessage = 'Request timed out. Please try again.';
    } else if (!error.response) {
      error.userMessage =
        'Cannot reach the SkillSwap server. Please ensure the backend is running on port 5000.';
    } else {
      error.userMessage = 'Something went wrong. Please try again.';
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'An unexpected error occurred.') =>
  error?.userMessage || error?.response?.data?.message || error?.message || fallback;

export default api;
