# DESTA B2B MARKET — REST API

Base URL: `http://localhost:4000/api`
Interactive Swagger/OpenAPI docs: `http://localhost:4000/api/docs`

Auth: send `Authorization: Bearer <accessToken>` for protected routes.
Tokens are obtained from `/auth/login` or `/auth/register` and rotated via `/auth/refresh`.

## Auth

| Method | Path | Roles | Body | Notes |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | public | `{ name, email, password, role?, phone? }` | Returns `{ user, accessToken, refreshToken }`; emails a verification OTP |
| POST | `/auth/login` | public | `{ email, password }` | Returns `{ user, accessToken, refreshToken }` |
| POST | `/auth/refresh` | public | `{ refreshToken }` | Rotates and returns a new token pair |
| POST | `/auth/verify-email` | public | `{ email, code }` | Marks the user email verified |
| POST | `/auth/logout` | any | — | Revokes refresh tokens |
| GET | `/auth/me` | any | — | Current user profile |

## Products

| Method | Path | Roles | Notes |
| --- | --- | --- | --- |
| GET | `/products` | public | Query: `search`, `categoryId`, `supplierId` |
| GET | `/products/categories` | public | List categories |
| GET | `/products/:id` | public | Single product |
| POST | `/products` | SUPPLIER, ADMIN | Create `{ name, price, stock, imageUrl?, categoryId? }` |
| PATCH | `/products/:id` | SUPPLIER, ADMIN | Owner-only update |
| DELETE | `/products/:id` | SUPPLIER, ADMIN | Owner-only delete |
| POST | `/products/categories` | SUPPLIER, ADMIN | Create `{ name }` |

## Cart & Orders

| Method | Path | Roles | Notes |
| --- | --- | --- | --- |
| GET | `/cart` | SHOPKEEPER | Get/create cart |
| POST | `/cart/items` | SHOPKEEPER | `{ productId, quantity }` |
| PATCH | `/cart/items/:productId` | SHOPKEEPER | `{ quantity }` |
| DELETE | `/cart/items/:productId` | SHOPKEEPER | Remove item |
| DELETE | `/cart` | SHOPKEEPER | Clear cart |
| POST | `/orders/checkout` | SHOPKEEPER | Creates one order per supplier, decrements stock |
| GET | `/orders` | SHOPKEEPER, SUPPLIER, ADMIN | Role-scoped list |
| GET | `/orders/:id` | any participant | Order detail |

## Payments (Mock Telebirr + escrow)

| Method | Path | Roles | Notes |
| --- | --- | --- | --- |
| POST | `/payments/pay` | SHOPKEEPER | `{ orderId, phone, pin }` → `HELD_IN_ESCROW` (PIN `0000` fails) |
| GET | `/payments/order/:orderId` | SHOPKEEPER, SUPPLIER, ADMIN | Payment status |
| POST | `/payments/order/:orderId/release` | ADMIN | Manual escrow release override |

## Delivery (GPS + OTP)

| Method | Path | Roles | Notes |
| --- | --- | --- | --- |
| GET | `/delivery/mine` | AGENT | Agent's deliveries |
| GET | `/delivery/order/:orderId` | any participant | Delivery + latest coordinates |
| POST | `/delivery/order/:orderId/assign` | ADMIN, SUPPLIER | `{ agentId }` |
| POST | `/delivery/order/:orderId/location` | AGENT | `{ latitude, longitude }` (send every ~5s) |
| POST | `/delivery/order/:orderId/otp` | AGENT | Emails delivery OTP to shopkeeper |
| POST | `/delivery/order/:orderId/confirm` | AGENT | `{ code }` → marks DELIVERED + releases escrow |

## Admin analytics

| Method | Path | Roles |
| --- | --- | --- |
| GET | `/admin/overview` | ADMIN |
| GET | `/admin/analytics/orders` | ADMIN |
| GET | `/admin/analytics/payments` | ADMIN |
| GET | `/admin/analytics/deliveries` | ADMIN |
| GET | `/admin/analytics/suppliers` | ADMIN |

## Users

| Method | Path | Roles |
| --- | --- | --- |
| GET | `/users` | ADMIN (query `role`) |
| GET | `/users/agents` | ADMIN, SUPPLIER |
| GET | `/users/:id` | ADMIN |

## Health

| Method | Path |
| --- | --- |
| GET | `/health` |
