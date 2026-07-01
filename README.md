# DESTA B2B MARKET

> Ethiopia’s digital B2B supply-chain marketplace — connecting **shopkeepers**, **suppliers**, **delivery agents** and **admins** with escrow payments, live GPS delivery tracking and OTP-verified handover.

Built as a **modular monolith** (easy to split into microservices later) using Next.js 15 + NestJS + Prisma + PostgreSQL.

---

## ✨ Features

| Domain | Highlights |
| --- | --- |
| **Auth** | Register/login, JWT access + refresh tokens, bcrypt hashing, role system (SHOPKEEPER / SUPPLIER / AGENT / ADMIN), email verification via OTP, protected routes |
| **Products** | Supplier catalog CRUD, categories, image URL, inventory, search & filtering, product cards |
| **Cart & Orders** | Cart add/update/remove, checkout grouped per supplier, atomic stock decrement, order history |
| **Payments** | Mock **Telebirr** gateway with **escrow** lifecycle: `PENDING → HELD_IN_ESCROW → RELEASED` |
| **Delivery** | Assign agents, GPS location updates every 5s, live Leaflet map tracking (polling) |
| **OTP** | Email OTP on handover; verifying it marks the order delivered **and auto-releases escrow** |
| **Admin** | KPIs + analytics for users, orders, payments, deliveries and top suppliers |

---

## 🧱 Tech stack

**Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui-style components, react-hook-form, zod, zustand, @tanstack/react-query, lucide-react, react-leaflet.

**Backend:** Node.js, NestJS, REST, JWT, bcrypt, Prisma ORM, Swagger.

**Database:** PostgreSQL.

**Infra / integrations:** Supabase (Storage/Auth/Realtime ready), Resend (email), Docker & Docker Compose, Vercel-ready frontend.

---

## 📁 Project structure

```
desta-market/
├─ apps/
│  ├─ web/                 # Next.js 15 frontend
│  │  └─ src/
│  │     ├─ app/           # routes: login, register, dashboard, products, cart, pay, orders, delivery, admin
│  │     ├─ components/    # ui/ primitives + navbar, map, product-card…
│  │     ├─ hooks/         # use-auth
│  │     ├─ services/      # typed API layer (no axios in components)
│  │     ├─ store/         # zustand auth store
│  │     └─ lib/           # api-client, utils
│  └─ backend/             # NestJS modular monolith
│     └─ src/
│        ├─ auth/ users/ products/ orders/ payments/ delivery/ notifications/ admin/
│        ├─ common/        # guards + decorators (roles, current-user)
│        └─ prisma/        # PrismaService/Module
├─ packages/
│  ├─ shared-types/        # API contract types shared by web + backend
│  ├─ shared-utils/        # framework-agnostic helpers
│  └─ shared-ui/           # shared design tokens
├─ prisma/
│  ├─ schema.prisma        # data model
│  └─ seed.ts              # demo users/products/order
├─ docker/                 # docker-compose + Dockerfiles
├─ .env.example
└─ README.md
```

---

## 🚀 Quick start

### Prerequisites
- Node.js ≥ 20, npm ≥ 10
- Docker (for PostgreSQL) — or a local Postgres instance

### 1. Install
```bash
npm install
cp .env.example .env      # then edit values as needed
```

### 2. Start the database
```bash
npm run db:up             # docker compose postgres
```

### 3. Migrate + seed
```bash
npm run prisma:generate
npm run prisma:migrate    # creates tables
npm run prisma:seed       # demo data
```

### 4. Run both apps
```bash
npm run dev               # web on :3000, api on :4000
```

- Web: http://localhost:3000
- API: http://localhost:4000/api
- Swagger docs: http://localhost:4000/api/docs

### Or run everything with Docker
```bash
docker compose -f docker/docker-compose.yml up --build
```

---

## 👤 Demo accounts (password: `Password123!`)

| Role | Email |
| --- | --- |
| Admin | `admin@desta.et` |
| Supplier | `supplier@desta.et` |
| Shopkeeper | `shop@desta.et` |
| Delivery agent | `agent@desta.et` |

> In dev (no `RESEND_API_KEY`), OTP/verification emails are printed to the **backend console** instead of being sent.

---

## 🔄 End-to-end flow

1. **Shopkeeper** browses products → adds to cart → checks out (order per supplier).
2. Pays via **Mock Telebirr** → funds `HELD_IN_ESCROW`.
3. **Supplier/Admin** assigns a **delivery agent**.
4. **Agent** shares live **GPS** (every 5s) → shopkeeper tracks on a map.
5. On arrival, agent sends an **email OTP** to the shopkeeper.
6. Agent enters the OTP → order `DELIVERED` → **escrow RELEASED** to supplier.

---

## 🔐 Environment variables

See [`.env.example`](./.env.example) for the full list (database, JWT secrets, Resend, Supabase, Telebirr mock, frontend API URL).

---

## 🗺️ Roadmap (phase status)

- [x] Phase 1 — Project foundation
- [x] Phase 2 — Authentication
- [x] Phase 3 — Product management
- [x] Phase 4 — Cart + Orders
- [x] Phase 5 — Mock Telebirr + escrow
- [x] Phase 6 — Delivery + live tracking
- [x] Phase 7 — OTP verification + escrow release
- [x] Phase 8 — Admin panel
- [x] Phase 9 — Docker + deployment config

See [`docs/API.md`](./docs/API.md) for the full REST reference.

---

## 📦 Migrating to real Telebirr

The mock lives in `apps/backend/src/payments/payments.service.ts` (`simulateGateway`).
Replace that single method with real Telebirr API calls — the escrow state machine
and everything downstream stays unchanged.

## 🧩 Path to microservices

Each NestJS module is already isolated with its own service/controller/DTOs and
talks to the DB via a shared `PrismaService`. To split out a service, lift a
module into its own Nest app and swap in-process calls for HTTP/queue messages.

## 📄 License

MIT
