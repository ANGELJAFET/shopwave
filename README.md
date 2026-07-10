# ShopWave

A full-stack e-commerce web application — built as a portfolio project to demonstrate
end-to-end skills across a modern React/Next.js frontend and a Node.js/Express REST API
backend, with real authentication, a real relational database, and a complete shopping
flow from product catalog to simulated checkout.

> **Portfolio project.** ShopWave is not a live store — checkout is simulated (no real
> payment gateway is integrated), and product images are placeholder photos. Everything
> else — auth, cart, orders, an admin dashboard — is real, working code backed by a real
> database.

---

## Tech stack

**Frontend**
`Next.js 14 (App Router)` · `React 18` · `TypeScript` · `Tailwind CSS` · `Zustand` · `Axios`

**Backend**
`Node.js` · `Express` · `TypeScript` · `Prisma ORM` · `SQLite` · `JWT (jsonwebtoken)` · `bcryptjs` · `Zod` · `Helmet`

**Tooling**
`ESLint` · `tsx` (dev runner) · `Prisma Migrate` · `npm workspaces-free two-package layout`

---

## Features

### Storefront (frontend)
- Home page with hero section, category shortcuts, and a featured products grid
- Product listing with **search, category filter, sort (price/name), and pagination**
- Product detail page with quantity selector and add-to-cart / buy-now
- Persistent shopping cart (Zustand + localStorage) with quantity controls and subtotal
- Checkout flow with a shipping address form, order summary, and simulated "Place Order"
- Order history on the account page, with live order status
- Login / register pages with client-side validation and inline error handling
- Responsive, coherent Tailwind design with loading and empty states throughout

### Admin dashboard (role-protected)
- Overview page with live store stats (revenue, orders, products, users)
- Product management: create, edit, and delete products with a modal form
- Order management: view every order and update its status (pending → shipped →
  delivered / cancelled) from a dropdown

### Backend REST API
- JWT auth: `register`, `login` (bcrypt-hashed passwords), `GET /auth/me`
- Products: full CRUD, with list-query support for `search`, `category`, `page`,
  `limit`, and `sort`
- Categories: public read, admin-only create/update/delete
- Orders: authenticated checkout that **re-validates price and stock server-side**
  (never trusts client-submitted prices), decrements stock atomically in a DB
  transaction, and records shipping details
- Admin-only endpoints for viewing all orders and updating order status
- Centralized error handling, Zod request validation, role-based route middleware,
  Helmet security headers, and CORS locked to the configured frontend origin

---

## Screenshots

_Screenshots coming soon._

---

## Architecture overview

```
shopwave/
├── backend/                 Express + TypeScript REST API
│   ├── prisma/
│   │   ├── schema.prisma    User, Category, Product, Order, OrderItem models
│   │   └── seed.ts          Seeds admin/demo users, categories, 16 products
│   └── src/
│       ├── routes/          auth, products, categories, orders, admin
│       ├── middleware/      JWT auth guard, role guard, zod validation, error handler
│       ├── lib/              prisma client, env loader, custom ApiError, enums
│       ├── app.ts           Express app wiring (helmet, cors, json, routes)
│       └── server.ts        Entry point
│
└── frontend/                 Next.js 14 App Router site
    ├── app/                  Routes: /, /products, /products/[id], /cart, /checkout,
    │                         /login, /register, /account, /admin/*
    ├── components/           Navbar, Footer, ProductCard, Spinner
    ├── store/                Zustand stores: cartStore (persisted), authStore (persisted)
    ├── lib/                  Axios client with auth-header interceptor, formatters
    └── types/                Shared TypeScript types mirroring the API shape
```

The two apps are **independent npm projects** (no monorepo tooling) that communicate
purely over HTTP — the frontend talks to the backend exclusively through
`NEXT_PUBLIC_API_URL`, exactly like a real deployed frontend would talk to a separately
hosted API.

### Database

The dev database is **SQLite**, chosen so the project runs anywhere with zero external
services — no Docker, no Postgres install required to try it out. The Prisma schema is
otherwise written to be portable: switching to PostgreSQL or MySQL in a real deployment
is a matter of changing the `datasource` provider and `DATABASE_URL` in
`backend/prisma/schema.prisma` — the models, routes, and application code do not change.
(One SQLite-specific detail: since SQLite has no native enum type, `Role` and
`OrderStatus` are stored as plain strings and validated at the application layer instead
of as Prisma `enum`s — on Postgres/MySQL these could become real enum columns.)

### Auth tradeoff (worth calling out)

The JWT is stored client-side via Zustand's `persist` middleware (i.e. in
`localStorage`), and attached to API requests via an Axios request interceptor. This
keeps the demo simple — no server-side session store, no cookie-signing setup — but it
means the token is readable by any JavaScript running on the page, which is a real XSS
risk in production. A production system would instead issue the JWT as an **httpOnly,
Secure, SameSite cookie** set by the server, so client-side JS could never read it
directly. This is a deliberate, documented tradeoff for a portfolio demo, not an
oversight.

---

## Local setup

### Prerequisites
- Node.js 18+
- npm

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # defaults work out of the box for local dev
npx prisma generate
npx prisma migrate dev --name init   # creates dev.db and applies the schema
npm run seed                 # seeds admin/demo users, categories, and products
npm run dev                  # starts the API on http://localhost:4000
```

Health check: `GET http://localhost:4000/api/health`

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL defaults to http://localhost:4000/api
npm run dev                  # starts the site on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000).

### Production builds

```bash
# backend
cd backend && npm run build && npm start

# frontend
cd frontend && npm run build && npm start
```

---

## Demo credentials

Seeded by `npm run seed` in the backend:

| Role  | Email                | Password    |
|-------|-----------------------|-------------|
| Admin | admin@shopwave.dev    | Admin123!   |
| User  | demo@shopwave.dev     | Demo123!    |

Log in with the admin account to access `/admin`. The login page also has one-click
buttons to autofill either demo account.

---

## API reference (summary)

| Method | Route                          | Auth        | Description                          |
|--------|----------------------------------|-------------|---------------------------------------|
| POST   | `/api/auth/register`            | Public      | Create an account, returns JWT        |
| POST   | `/api/auth/login`                | Public      | Log in, returns JWT                   |
| GET    | `/api/auth/me`                   | User        | Current user profile                  |
| GET    | `/api/products`                  | Public      | List products (search/filter/sort/paginate) |
| GET    | `/api/products/:id`               | Public      | Product detail                        |
| POST   | `/api/products`                  | Admin       | Create product                        |
| PUT    | `/api/products/:id`                | Admin       | Update product                        |
| DELETE | `/api/products/:id`                | Admin       | Delete product                        |
| GET    | `/api/categories`                 | Public      | List categories                       |
| POST/PUT/DELETE | `/api/categories[/:id]`  | Admin       | Manage categories                     |
| POST   | `/api/orders`                     | User        | Place an order (simulated checkout)   |
| GET    | `/api/orders`                     | User        | Current user's order history          |
| GET    | `/api/orders/:id`                  | User/Admin  | Order detail (owner or admin)         |
| GET    | `/api/admin/orders`                | Admin       | All orders                            |
| PATCH  | `/api/admin/orders/:id/status`      | Admin       | Update order status                   |
| GET    | `/api/admin/stats`                 | Admin       | Store overview stats                  |

---

## Why this project

This project was built to demonstrate practical, end-to-end full-stack skills for job
applications: a typed REST API with real auth and authorization, a normalized relational
schema with proper transactions, and a modern, responsive frontend consuming that API —
the same shape of work as a typical production e-commerce feature.
