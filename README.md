# Vendora — Ecommerce Client

<p>
  <a href="https://github.com/hoopyTL/Ecommerce-Client/actions/workflows/ci.yml">
    <img src="https://github.com/hoopyTL/Ecommerce-Client/actions/workflows/ci.yml/badge.svg" alt="CI" />
  </a>
  <img src="https://img.shields.io/static/v1?label=React&message=19&color=61DAFB&style=flat&logo=react&logoColor=111111" alt="React 19" />
  <img src="https://img.shields.io/static/v1?label=TypeScript&message=5.7&color=3178C6&style=flat&logo=typescript&logoColor=white" alt="TypeScript 5.7" />
  <img src="https://img.shields.io/static/v1?label=Vite&message=6&color=646CFF&style=flat&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/static/v1?label=Tailwind%20CSS&message=4&color=06B6D4&style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/static/v1?label=TanStack%20Query&message=5&color=FF4154&style=flat&logo=reactquery&logoColor=white" alt="TanStack Query 5" />
</p>

Multi-vendor e-commerce frontend SPA (**Vendora**) built with React 19, TypeScript, Vite 6, Tailwind CSS v4, Radix UI, React Router v7, TanStack Query v5, React Hook Form, and Zod v4. Designed as the companion web client for [Ecommerce-NestJS](https://github.com/hoopyTL/Ecommerce-NestJS), covering three role-based workspaces in one codebase: a buyer storefront, a seller operations portal, and an admin RBAC backoffice.

**Implemented:** Editorial flagship landing page, URL-synced catalog discovery with 2-level categories and hover prefetching, Cartesian variant/SKU product detail pages, shop storefronts, email OTP registration/recovery, Google OAuth 2.0 callback, 2FA TOTP setup/disable, shop-grouped cart with optimistic updates and in-place SKU switching, multi-shop checkout, QR payment session polling with countdown, order history with frozen SKU snapshots, profile and S3/local avatar upload, Seller Portal (product/SKU matrix builder, multilingual translations, shop order fulfillment), Admin Backoffice (brands, 2-level categories, languages, users, roles & dynamic RBAC permission matrix), `vi`/`en` i18n, Light/Dark (`#202022`) theme without FOUC, Vercel SPA deployment, and GitHub Actions CI. **Planned:** Vitest/Playwright automated suites, verified product reviews, and WebSocket payment/chat updates once the corresponding backend modules ship.

## How Core Flows Work

### Single-Flight Token Refresh & Error Normalization
All API traffic passes through a single Axios client ([src/lib/api.ts](src/lib/api.ts)) configured with `VITE_API_URL`, automatic `Bearer` injection, `Accept-Language` headers, `?lang=` query synchronization, and custom `URLSearchParams` array serialization for filter parameters (`brandIds`, `categories`). When concurrent requests hit `401 Unauthorized`, the response interceptor shares one module-level `refreshPromise` to call `POST /auth/refresh-token` once, avoiding `Error.RefreshTokenRevoked` race conditions under backend refresh-token rotation. If refresh fails, tokens are cleared and a `vendora:session-expired` event resets `AuthProvider` and TanStack Query caches.

`normalizeApiError()` maps all three NestJS error payloads—Zod `422` field arrays (`errors[]`), domain field-error arrays (`message[]`), and string `Error.<Key>` `HttpException` responses—into a uniform `{ statusCode, code, message, fieldErrors }` shape translated in Vietnamese and English for direct `react-hook-form` binding.

### Dynamic Route-Level RBAC & Workspace Isolation
Route access mirrors backend permissions ([src/lib/permissions.ts](src/lib/permissions.ts)) directly from the live `GET /profile` response (`user.role.permissions`), matching both `/api/v1/...` and unprefixed paths by HTTP method. `RequirePermission` supports both exact permission checks and `anyOf` entry guards for `/seller/*` and `/admin/*`, while client hooks gate background fetches by permission (for example, `useCart` checks `GET /api/v1/cart` before querying so `SELLER` sessions do not trigger avoidable `403` responses).

### Optimistic Mutations, Prefetching & Code Splitting
Cart quantity changes, cart deletions, seller product deletions, seller order status transitions, and admin role mutations apply optimistic TanStack Query cache updates with snapshot rollback on failure. Rapid cart stepper clicks share `mutationKey: ['cart-update']` so cache invalidation runs only after the final in-flight mutation settles. Hovering or focusing a product card prefetches its detail query, and all 27 screens plus `SellerShell` and `AdminShell` are lazy-loaded via `React.lazy` + `<Suspense>` inside an `<ErrorBoundary>`, paired with manual vendor chunking in [vite.config.ts](vite.config.ts).

### Cartesian SKU Sync, Media Fallback & Payment Polling
- **SKU Matrix ([src/lib/sku.ts](src/lib/sku.ts)):** `generateSkuCombinations()` and `syncSkusWithVariants()` mirror the backend Cartesian SKU generator 1-to-1 while preserving prices, stock, and SKU images when sellers edit variant options.
- **Resilient Image Upload ([src/features/profile/media.api.ts](src/features/profile/media.api.ts)):** Avatar uploads request a presigned S3 `PUT` URL first and fall back automatically to multipart `POST /media/images/upload` when S3 is not configured locally, while propagating `422` validation errors immediately.
- **Payment Session Polling ([src/features/payment/usePaymentSession.ts](src/features/payment/usePaymentSession.ts)):** `usePaymentSession` polls `GET /payment/:paymentId` every `3000ms` strictly while `status === 'PENDING'` and before `expiresAt`, automatically stopping and invalidating `['orders']` and `['cart']` upon `SUCCESS` or `FAILED`.

## Client Architecture

```mermaid
flowchart TB
    Browser["Browser (index.html pre-hydration theme + lang)"] --> App["App Router (React Router v7 + React.lazy + ErrorBoundary)"]
    App --> Shells["Role Shells & Guards\nStorefrontShell · AuthShell · AccountShell\nSellerShell (RBAC) · AdminShell (RBAC)"]
    Shells --> Screens["27 Thin Screens (src/screens/*)"]
    Screens --> UI["Design System Primitives (src/ui/*)\nRadix UI + Gate + Tailwind v4 tokens.css"]
    Screens --> Features["Vertical Feature Slices (src/features/*)\nHooks · Optimistic Mutations · Zod v4 Schemas"]
    Features --> API["Single HTTP Client (src/lib/api.ts)\nSingle-Flight 401 Refresh · i18n · normalizeApiError"]
    Features --> Contracts["Typed DTO Contracts (src/contracts/*)"]
    API <--> Backend["Ecommerce API NestJS (/api/v1)\nAuth · Catalog · Cart · Orders · Payment · RBAC"]
    Features -. "Presigned PUT (fallback multipart)" .-> Media["AWS S3 / Local Media"]
```

## Workspaces & Routes

| Workspace | Route Prefix / Paths | Shell & Access Guard | Key Capabilities |
| --- | --- | --- | --- |
| **Storefront** | `/`, `/products`, `/products/:productId`, `/shops/:shopId` | `StorefrontShell` (Public) | Editorial landing page, URL-synced filtering/sorting, colorway swatches, Cartesian SKU picker, shop catalog |
| **Authentication** | `/login`, `/register`, `/forgot-password`, `/oauth-google-callback` | `AuthShell` (`GuestOnly` / OAuth) | Email OTP verification with countdown, 2FA TOTP/OTP step, Google OAuth 2.0 callback, `?returnTo=` redirect |
| **Buyer Checkout & Account** | `/cart`, `/checkout`, `/payment/:paymentId`, `/account/orders*`, `/account/profile`, `/account/security` | `StorefrontShell` / `AccountShell` (`RequireAuth`) | Shop-grouped cart drawer & full cart, multi-shop checkout, QR polling with countdown, frozen-snapshot orders, profile/avatar upload, password & 2FA TOTP management |
| **Seller Portal** | `/seller/products`, `/seller/products/new`, `/seller/products/:productId/edit`, `/seller/orders*` | `SellerShell` (`RequireAuth` + `RequirePermission`) | Draft/scheduled/published product CRUD, multi-image upload, Cartesian SKU matrix builder, `vi`/`en` translations, shop order lifecycle |
| **Admin Backoffice** | `/admin/brands`, `/admin/categories`, `/admin/languages`, `/admin/users`, `/admin/roles`, `/admin/permissions` | `AdminShell` (`RequireAuth` + `RequirePermission`) | Multilingual brands and 2-level category tree, language catalog, user status/role management (self-edit guard), dynamic RBAC permission matrix |

## Design Trade-offs & Current Limitations

- **Tokens in `localStorage`:** Access and refresh tokens are persisted in `localStorage` ([src/lib/storage.ts](src/lib/storage.ts)) to support cross-origin Vercel-to-Railway deployments without shared cookie domains. Moving refresh tokens to `HttpOnly; Secure; SameSite` cookies under a shared parent domain is recommended for hardened production environments.
- **Client-configured SePay VietQR display:** `PaymentQrScreen` renders a live SePay VietQR image (`https://qr.sepay.vn/img`) and beneficiary bank details when `VITE_PAYMENT_BANK_CODE` and `VITE_PAYMENT_ACCOUNT_NUMBER` (plus optional `VITE_PAYMENT_ACCOUNT_NAME`) are configured, falling back gracefully to an internal sample QR (`VENDORA|<paymentCode>|<totalAmount>`) when unset or offline. Moving bank metadata into `GET /payment/:paymentId` is recommended if multi-account or server-side bank rotation is needed later.
- **Payment polling (`3000ms`):** Payment confirmation relies on bounded HTTP polling while `PENDING` and unexpired; this is structured to swap to WebSocket push notifications once the backend Socket.IO gateway is implemented.
- **Automated testing:** CI currently enforces linting, strict TypeScript compilation, and production builds; automated Vitest unit tests and Playwright E2E suites covering Buyer, Seller, and Admin flows are not yet added.
- **Upcoming work:** Verified product reviews and WebSocket notifications/chat once the corresponding backend modules land.

## Deployment & Live Demo

| Service | Endpoint | Notes |
| --- | --- | --- |
| **Frontend Storefront (Vercel)** | [https://vendora-hoopy.vercel.app](https://vendora-hoopy.vercel.app) | Production SPA connected via `VITE_API_URL`; origin whitelisted in backend `CORS_ORIGINS` |
| **Companion Backend Repo** | [https://github.com/hoopyTL/Ecommerce-NestJS](https://github.com/hoopyTL/Ecommerce-NestJS) | NestJS 11 + PostgreSQL 16 + Prisma 6 + Redis 7 + BullMQ |
| **Swagger / OpenAPI** | [https://ecommerce-api-production-2cd0ba6f.up.railway.app/docs](https://ecommerce-api-production-2cd0ba6f.up.railway.app/docs) | Interactive API docs backing this client |
| **API Health (Readiness)** | [https://ecommerce-api-production-2cd0ba6f.up.railway.app/api/v1/health/ready](https://ecommerce-api-production-2cd0ba6f.up.railway.app/api/v1/health/ready) | Live PostgreSQL & Redis readiness probe (`200 OK`) |
| **API Base URL (Railway)** | `https://ecommerce-api-production-2cd0ba6f.up.railway.app/api/v1` | Production `VITE_API_URL` value configured in Vercel |

Client-side routes on Vercel rewrite cleanly to `/index.html` via [vercel.json](vercel.json). Every push and pull request targeting `main` is verified by [.github/workflows/ci.yml](.github/workflows/ci.yml) (Node 22, `npm ci`, ESLint, `tsc -b --noEmit`, and `vite build`).

## Quick Start

Requires **Node.js >= 20**, **npm >= 10**, and a running instance of [Ecommerce-NestJS](https://github.com/hoopyTL/Ecommerce-NestJS) on port `3000` (or another API origin whose `CORS_ORIGINS` allows `http://localhost:3300`).

```bash
npm install
cp .env.example .env.local
npm run dev
```

The dev server starts at `http://localhost:3300` and defaults `VITE_API_URL` to `http://localhost:3000/api/v1`.

Pre-seeded local accounts from the backend's `npm run db:setup:dev` (blocked in `production`; default password `Dev@123456`):
- `seller1@dev.ecommerce.local` / `seller2@dev.ecommerce.local` (`SELLER`, `ACTIVE` — two distinct shops for multi-vendor & Seller Portal flows)
- `client1@dev.ecommerce.local` (`CLIENT`, `ACTIVE`) and `inactive@dev.ecommerce.local` (`CLIENT`, `INACTIVE`)

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Bundler** | React 19, TypeScript 5.7, Vite 6 (`@vitejs/plugin-react-swc`), React Router v7 |
| **Styling & Design System** | Tailwind CSS v4 (`@tailwindcss/vite`), CSS custom property tokens ([src/styles/tokens.css](src/styles/tokens.css)), `@fontsource/be-vietnam-pro`, `@fontsource/jetbrains-mono` |
| **UI Primitives & Feedback** | Radix UI (`dialog`, `select`, `tabs`, `dropdown-menu`, `switch`, `checkbox`), `lucide-react`, `sonner`, `qrcode.react` |
| **Server State & HTTP** | TanStack Query v5 (`staleTime: 60s`, selective retry skipping `4xx`), Axios 1.8 |
| **Forms & Validation** | React Hook Form 7, Zod v4, `@hookform/resolvers` |
| **Quality & Delivery** | ESLint 9, `typescript-eslint`, GitHub Actions CI, Vercel SPA Hosting |

## Project Structure

```text
src/
├── app/            # Root router, lazy screen loaders, Auth/Cart/I18n/Theme providers
├── contracts/      # TypeScript DTO interfaces mirroring Ecommerce-NestJS
├── features/       # Vertical slices (auth, catalog, cart, checkout, payment, orders, profile, landing, seller, admin)
├── lib/            # Axios client, error dictionary, RBAC helpers, i18n, SKU math, routes, formatting, storage
├── screens/        # 27 route-level screens (storefront, account, seller/, admin/)
├── shells/         # Role layouts (Storefront, Auth, Account, Seller, Admin) and route guards
├── styles/         # Tailwind v4 theme and Light/Dark design tokens (tokens.css)
└── ui/             # Reusable Radix-backed primitives, Gate state boundary, ErrorBoundary, skeletons
```

Additional documentation in this repository:
- [DESIGN.md](DESIGN.md) — Design system tokens (Light & `#202022` Dark Mode, typography, surfaces, motion)

## Verification & Scripts

```bash
npm run lint
npx tsc -b --noEmit
npm run build
```

<details>
<summary><strong>Environment Variables (.env.example)</strong></summary>

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `http://localhost:3000/api/v1` | Backend REST API base URL including `/api/v1` (trailing slashes are trimmed automatically) |

</details>

<details>
<summary><strong>Available npm Scripts (package.json)</strong></summary>

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Start local Vite dev server on `http://localhost:3300` |
| `npm run lint` | `eslint .` | Run ESLint across the repository |
| `npm run build` | `tsc -b && vite build` | Type-check project references and build production bundle into `dist/` |
| `npm run preview` | `vite preview` | Preview the built production bundle locally |

</details>

## License

Distributed under the [MIT License](LICENSE).
