const TOKEN_STORAGE_KEY = "athenaeum_auth_token";
const DEFAULT_API_BASE_URL = "https://chiluverisuryateja-library-management.onrender.com";
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(
  /\/+$/,
  ""
);

let onUnauthorizedCallback = null;

export function setUnauthorizedHandler(callback) {
  onUnauthorizedCallback = callback;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

/**
 * Extracts a clean human-readable message from Django REST Framework error shapes:
 * - { error: "..." }
 * - { detail: "..." }
 * - { field: ["..."], non_field_errors: ["..."] }
 */
export function extractApiError(data, fallback = "Something went wrong. Please try again.") {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (typeof data.error === "string") return data.error;
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
    return String(data.non_field_errors[0]);
  }
  if (typeof data === "object") {
    const entries = Object.entries(data);
    if (entries.length > 0) {
      const [field, value] = entries[0];
      const msg = Array.isArray(value) ? value[0] : value;
      if (field === "non_field_errors") return String(msg);
      const label = field.charAt(0).toUpperCase() + field.slice(1).replaceAll("_", " ");
      return `${label}: ${msg}`;
    }
  }
  return fallback;
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Lightweight fetch wrapper configured for DRF TokenAuthentication.
 */
export async function apiRequest(path, options = {}) {
  const { method = "GET", body, auth = true, signal } = options;
  const headers = { Accept: "application/json" };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Token ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError(
      "Unable to reach the server. Please make sure the backend API is running.",
      0,
      null
    );
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const text = await response.text();
    data = text || null;
  }

  if (!response.ok) {
    if (response.status === 401 && auth && typeof onUnauthorizedCallback === "function") {
      onUnauthorizedCallback();
    }
    throw new ApiError(extractApiError(data), response.status, data);
  }

  return data;
}
