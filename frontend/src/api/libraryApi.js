import { apiRequest } from "./client";

// Auth endpoints
export const authApi = {
  register: (payload) =>
    apiRequest("/api/auth/register/", { method: "POST", body: payload, auth: false }),
  login: (payload) =>
    apiRequest("/api/auth/login/", { method: "POST", body: payload, auth: false }),
  logout: () => apiRequest("/api/auth/logout/", { method: "POST" }),
  me: () => apiRequest("/api/auth/me/"),
};

// Book catalog endpoints
export const booksApi = {
  list: (search = "", signal) => {
    const query = search.trim()
      ? `?search=${encodeURIComponent(search.trim())}`
      : "";
    return apiRequest(`/api/books/${query}`, { signal });
  },
  get: (id) => apiRequest(`/api/books/${id}/`),
  create: (payload) =>
    apiRequest("/api/books/", { method: "POST", body: payload }),
  update: (id, payload) =>
    apiRequest(`/api/books/${id}/`, { method: "PATCH", body: payload }),
  remove: (id) => apiRequest(`/api/books/${id}/`, { method: "DELETE" }),
  borrow: (id) => apiRequest(`/api/books/${id}/borrow/`, { method: "POST" }),
  returnBook: (id) => apiRequest(`/api/books/${id}/return/`, { method: "POST" }),
};

// User borrow history
export const borrowsApi = {
  myList: () => apiRequest("/api/borrows/my/"),
};

// Admin endpoints
export const adminApi = {
  users: () => apiRequest("/api/admin/users/"),
  borrows: () => apiRequest("/api/admin/borrows/"),
};
