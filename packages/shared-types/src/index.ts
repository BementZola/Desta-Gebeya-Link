/**
 * @desta/shared-types
 * Types shared between the Next.js web app and the NestJS backend so the
 * API contract stays in sync across the monorepo.
 */

export type Role = 'SHOPKEEPER' | 'SUPPLIER' | 'AGENT' | 'ADMIN';

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'ASSIGNED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'PENDING'
  | 'HELD_IN_ESCROW'
  | 'RELEASED'
  | 'FAILED'
  | 'REFUNDED';

export type DeliveryStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'FAILED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string | null;
  emailVerified: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  imageUrl?: string | null;
  supplierId: string;
  categoryId?: string | null;
  category?: Category | null;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
}

export interface Cart {
  id: string;
  items: CartItem[];
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  product?: Product;
}

export interface Order {
  id: string;
  shopkeeperId: string;
  supplierId: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  payment?: Payment | null;
  delivery?: Delivery | null;
  createdAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  transactionId: string;
  status: PaymentStatus;
  phone?: string | null;
}

export interface Delivery {
  id: string;
  orderId: string;
  agentId?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: DeliveryStatus;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: User;
}
