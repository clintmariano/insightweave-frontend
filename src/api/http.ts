import axios from 'axios';
import { API_BASE_URL } from '@/lib/env';

export const http = axios.create({ baseURL: API_BASE_URL, timeout: 15000 });

http.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err?.response?.data?.message || err.message || 'Network error';
    return Promise.reject(new Error(msg));
  }
);
