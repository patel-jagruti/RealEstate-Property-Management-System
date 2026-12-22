import axios from "axios";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Fetches available properties from the backend with optional query filters.
 */
export async function fetchProperties(params = {}, signal) {
  const response = await apiClient.get("/properties", { params, signal });
  return response.data?.data || [];
}

/**
 * Fetches a single available property by ID.
 */
export async function fetchPropertyById(id, signal) {
  const response = await apiClient.get(`/properties/${id}`, { signal });
  return response.data?.data || null;
}

/**
 * Requests a fresh HMAC-signed CSRF cookie + token pair from the backend.
 */
export async function fetchCsrfToken() {
  const response = await apiClient.get("/csrf-token");
  return response.data?.csrfToken;
}

/**
 * Submits a property visit booking protected by CSRF token and Idempotency-Key.
 */
export async function submitBooking(payload, { csrfToken, idempotencyKey }) {
  const response = await apiClient.post("/bookings", payload, {
    headers: {
      "X-CSRF-Token": csrfToken,
      "Idempotency-Key": idempotencyKey,
    },
  });
  return response.data;
}
