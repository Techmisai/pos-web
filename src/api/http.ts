import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
  timeout: 5000,
});

api.interceptors.response.use(
  r => r,
  e => {
    console.warn("API error (non-blocking)", e);
    return Promise.reject(e);
  }
);