import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT from localStorage on every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("naheed_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("naheed_token");
      window.location.href = "/auth/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ────────────────────────────────────────────────
export const authApi = {
  login:    (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  register: (data: { name: string; email: string; password: string; phone: string }) =>
    api.post("/auth/register", data),
  me:       () => api.get("/auth/me"),
};

// ── Products ────────────────────────────────────────────
export const productApi = {
  list: (params?: Record<string, string | number>) =>
    api.get("/products", { params }),
  get:  (slug: string) => api.get(`/products/${slug}`),
  addReview: (id: string, data: { rating: number; comment: string }) =>
    api.post(`/products/${id}/reviews`, data),
};

// ── Orders ──────────────────────────────────────────────
export const orderApi = {
  place:   (data: unknown) => api.post("/orders", data),
  myOrders: ()             => api.get("/orders/my"),
  get:     (id: string)    => api.get(`/orders/${id}`),
  cancel:  (id: string, reason: string) =>
    api.patch(`/orders/${id}/cancel`, { reason }),
};

// ── Users ───────────────────────────────────────────────
export const userApi = {
  updateProfile: (data: unknown) => api.patch("/users/profile", data),
  toggleWishlist: (productId: string) =>
    api.post(`/users/wishlist/${productId}`),
  getWishlist: () => api.get("/users/wishlist"),
};

// ── Admin ───────────────────────────────────────────────
export const adminApi = {
  dashboard:  (range = 30)  => api.get(`/admin/dashboard?range=${range}`),
  orders:     (params?: unknown) => api.get("/admin/orders", { params }),
  updateOrderStatus: (id: string, data: unknown) =>
    api.patch(`/orders/${id}/status`, data),
  createProduct: (formData: FormData) =>
    api.post("/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updateProduct: (id: string, data: unknown) =>
    api.patch(`/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/products/${id}`),
};
