import axios from "axios";

const apiBaseUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:5000/api");

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

export function getErrorMessage(error, fallback = "The request failed.") {
  return error.response?.data?.message || error.message || fallback;
}

export default api;
