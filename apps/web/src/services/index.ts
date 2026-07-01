/**
 * API service layer. Each function wraps a backend endpoint and returns typed
 * data. UI/components never call axios directly — they import from here.
 */
import { api } from '@/lib/api-client';
import type {
  AuthResponse,
  Cart,
  Category,
  Delivery,
  Order,
  Payment,
  Product,
  Role,
  User,
} from '@desta/shared-types';

// ---- Auth ----
export const authService = {
  register: (body: { name: string; email: string; password: string; role?: Role; phone?: string }) =>
    api.post<AuthResponse>('/auth/register', body).then((r) => r.data),
  login: (body: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', body).then((r) => r.data),
  verifyEmail: (body: { email: string; code: string }) =>
    api.post('/auth/verify-email', body).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
};

// ---- Products ----
export const productService = {
  list: (params?: { search?: string; categoryId?: string; supplierId?: string }) =>
    api.get<Product[]>('/products', { params }).then((r) => r.data),
  get: (id: string) => api.get<Product>(`/products/${id}`).then((r) => r.data),
  categories: () => api.get<Category[]>('/products/categories').then((r) => r.data),
  create: (body: Partial<Product>) => api.post<Product>('/products', body).then((r) => r.data),
  update: (id: string, body: Partial<Product>) =>
    api.patch<Product>(`/products/${id}`, body).then((r) => r.data),
  remove: (id: string) => api.delete(`/products/${id}`).then((r) => r.data),
  createCategory: (name: string) =>
    api.post<Category>('/products/categories', { name }).then((r) => r.data),
};

// ---- Cart ----
export const cartService = {
  get: () => api.get<Cart>('/cart').then((r) => r.data),
  add: (productId: string, quantity: number) =>
    api.post<Cart>('/cart/items', { productId, quantity }).then((r) => r.data),
  update: (productId: string, quantity: number) =>
    api.patch<Cart>(`/cart/items/${productId}`, { quantity }).then((r) => r.data),
  remove: (productId: string) => api.delete<Cart>(`/cart/items/${productId}`).then((r) => r.data),
  clear: () => api.delete<Cart>('/cart').then((r) => r.data),
};

// ---- Orders ----
export const orderService = {
  checkout: () => api.post<Order[]>('/orders/checkout').then((r) => r.data),
  list: () => api.get<Order[]>('/orders').then((r) => r.data),
  get: (id: string) => api.get<Order>(`/orders/${id}`).then((r) => r.data),
};

// ---- Payments ----
export const paymentService = {
  pay: (body: { orderId: string; phone: string; pin: string }) =>
    api.post<{ payment: Payment; message: string }>('/payments/pay', body).then((r) => r.data),
  getByOrder: (orderId: string) =>
    api.get<Payment>(`/payments/order/${orderId}`).then((r) => r.data),
};

// ---- Delivery ----
export const deliveryService = {
  mine: () => api.get<Delivery[]>('/delivery/mine').then((r) => r.data),
  getByOrder: (orderId: string) =>
    api.get<Delivery>(`/delivery/order/${orderId}`).then((r) => r.data),
  assign: (orderId: string, agentId: string) =>
    api.post(`/delivery/order/${orderId}/assign`, { agentId }).then((r) => r.data),
  updateLocation: (orderId: string, latitude: number, longitude: number) =>
    api.post(`/delivery/order/${orderId}/location`, { latitude, longitude }).then((r) => r.data),
  requestOtp: (orderId: string) =>
    api.post(`/delivery/order/${orderId}/otp`).then((r) => r.data),
  confirm: (orderId: string, code: string) =>
    api.post(`/delivery/order/${orderId}/confirm`, { code }).then((r) => r.data),
};

// ---- Users / Admin ----
export const userService = {
  list: (role?: Role) => api.get<User[]>('/users', { params: { role } }).then((r) => r.data),
  agents: () => api.get<User[]>('/users/agents').then((r) => r.data),
};

export const adminService = {
  overview: () => api.get('/admin/overview').then((r) => r.data),
  orders: () => api.get('/admin/analytics/orders').then((r) => r.data),
  payments: () => api.get('/admin/analytics/payments').then((r) => r.data),
  deliveries: () => api.get('/admin/analytics/deliveries').then((r) => r.data),
  suppliers: () => api.get('/admin/analytics/suppliers').then((r) => r.data),
};
