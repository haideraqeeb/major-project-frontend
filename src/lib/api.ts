import axios from 'axios';
import { toast } from 'sonner';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 180000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorData = error.response?.data?.error;
    if (errorData) {
      switch (error.response.status) {
        case 429:
          toast.error('Too many requests. Please wait a moment.');
          break;
        case 413:
          toast.error('File is too large. Maximum size is 50MB.');
          break;
        case 404:
          toast.error(errorData.message || 'Resource not found');
          break;
        case 422:
          toast.error(errorData.message || 'Processing failed');
          break;
        default:
          toast.error(errorData.message || 'An error occurred');
      }
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timed out. Please try again.');
    } else {
      toast.error('Network error. Please check your connection.');
    }
    return Promise.reject(error);
  }
);

export default api;
