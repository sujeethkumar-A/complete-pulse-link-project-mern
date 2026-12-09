import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

export function getErrorMessage(error, fallback = "The request failed.") {
  return error.response?.data?.message || error.message || fallback;
}

export default api;
