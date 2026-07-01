/**
 * @desta/shared-ui - shared design tokens reused by the web app.
 * (Component primitives live in apps/web/src/components/ui via shadcn/ui.)
 */

export const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-blue-100 text-blue-800',
  HELD_IN_ESCROW: 'bg-indigo-100 text-indigo-800',
  RELEASED: 'bg-green-100 text-green-800',
  ASSIGNED: 'bg-purple-100 text-purple-800',
  IN_TRANSIT: 'bg-orange-100 text-orange-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
};

export const BRAND = {
  name: 'DESTA B2B MARKET',
  primary: '#0f766e',
  tagline: 'Ethiopia’s digital supply chain',
};
