# FitCart — Phase 3 Backend Implementation

## 1. Overview
Phase 3 implements the FitCart REST API and MongoDB persistence layer inside `server/` using **Node.js, Express.js, TypeScript, Mongoose, Zod, dotenv, and cors**. The frontend (`client/`) remains decoupled on mock data until Phase 4 integration.

---

## 2. Backend Layered Architecture
- **`src/config/` (`env.ts`, `db.ts`):** Validates environment variables with Zod before startup and manages Mongoose connection lifecycle.
- **`src/models/` (`Product.ts`, `Order.ts`):** Mongoose schemas, indexes, field validation, and automatic `createdAt`/`updatedAt` timestamps.
- **`src/validators/` (`productValidator.ts`, `orderValidator.ts`):** Zod schemas for query parameters, ObjectId route parameters, and checkout order payloads.
- **`src/middleware/` (`validateRequest.ts`, `notFound.ts`, `errorHandler.ts`):** Blocks unsafe `$` / dotted keys, validates requests, handles unknown routes (`404`), and formats uniform JSON error responses without leaking stack traces or connection strings.
- **`src/services/` (`productService.ts`, `orderService.ts`):** Core business logic for catalog filtering/sorting, server-side pricing, inventory checks, atomic stock updates with rollback, and safe order projections.
- **`src/controllers/` & `src/routes/`:** Thin HTTP request/response adapters mapped onto `/api/health`, `/api/products`, and `/api/orders`.
- **`src/utils/` (`calculateTotals.ts`, `generateOrderNumber.ts`, `AppError.ts`):** Pure helpers for integer paise arithmetic, unpredictable order references (`FC-YYYYMMDD-XXXXXXXX`), and typed HTTP errors.
- **`src/app.ts` & `src/server.ts`:** `createApp()` is separated from `server.ts` (`connectDatabase` -> `app.listen` -> graceful `SIGINT`/`SIGTERM` shutdown) so Supertest can test Express routes directly.

---

## 3. Dependencies and Purpose
| Package | Type | Purpose |
| :--- | :--- | :--- |
| `express` | Runtime | HTTP routing, JSON body parsing, middleware pipeline |
| `mongoose` | Runtime | MongoDB ODM for schemas, validation, indexes, and queries |
| `dotenv` | Runtime | Loads `server/.env` configuration in local development |
| `cors` | Runtime | Restricts cross-origin API access to `CLIENT_URL` (`http://localhost:5173`) |
| `zod` | Runtime | Validates environment variables, query strings, params, and request bodies |
| `typescript`, `@types/*`, `tsx` | Dev | Static TypeScript compilation (`NodeNext`) and fast dev/seed execution |
| `vitest`, `supertest` | Dev | Automated unit and HTTP integration testing against `fitcart_test` |
| `eslint`, `typescript-eslint` | Dev | Static linting and code quality enforcement |

---

## 4. Environment & MongoDB Connection Procedure
- Local configuration is stored in `server/.env` (gitignored) with `server/.env.example` tracking required variable names:
  - `PORT=5000`
  - `NODE_ENV=development`
  - `MONGODB_URI=mongodb://127.0.0.1:27017/fitcart`
  - `CLIENT_URL=http://localhost:5173`
- `server.ts` validates all variables via `loadEnv()` and connects to MongoDB (`connectDatabase`) **before** calling `app.listen()`.
- Since `mongosh` is not in the host `PATH`, database connectivity and inspection are performed directly through Mongoose.

---

## 5. Database Seeding Procedure
- `src/data/seedCatalog.ts` mirrors all 20 products from Phase 2 (`client/src/data/products.ts`) using stable `sku` (`fc-str-001`..`fc-bag-020`), `slug`, and local image asset identifiers (e.g., `adjustable-dumbbells.jpg`, `foam-roller.svg`) instead of Vite dev URLs or build hashes.
- `src/scripts/seedProducts.ts` executes idempotent upserts (`Product.updateOne({ sku }, { $set: catalogFields, $setOnInsert: { stock } }, { upsert: true })`), preventing duplicates, preserving existing orders, and avoiding stock resets on repeated runs.
- Verified with `npm run seed` twice on `fitcart`: first run inserted `20` products; second run updated `20` with `0` duplicates (`total products in DB: 20`).

---

## 6. Server-Side Price Calculation & Paise Arithmetic
- All prices in the catalog and API responses use Indian Rupees (`₹`) for compatibility with the Phase 2 frontend.
- Inside `src/utils/calculateTotals.ts`, rupee amounts are converted to **integer paise** (`Math.round(rupees * 100)`) prior to multiplication and summation (`FREE_DELIVERY_THRESHOLD_PAISE = 199900`, `STANDARD_DELIVERY_CHARGE_PAISE = 9900`), then converted back to rupees (`/ 100`).
- Client-supplied `price`, `unitPrice`, `subtotal`, `shippingFee`, or `totalAmount` values are stripped and ignored; `orderService.ts` calculates everything from MongoDB `Product.price`.

---

## 7. Validation, Security & Error Handling
- Zod validates customer fields (`fullName`, `email`, 10-digit Indian `phone`, `address`/`street`, `city`, `state`, 6-digit Indian `pinCode`), non-empty `items` arrays, valid ObjectIds, and positive integer quantities (`1–100`).
- `validateRequest.ts` rejects any request containing `$` operator keys or dotted keys to mitigate NoSQL injection.
- Duplicate `productId` items in a single order are merged by summing quantities before stock validation.
- `GET /api/orders/:id` and `POST /api/orders` return a safe order confirmation projection (`fullName`, `city`, `state`, product snapshots, totals, statuses) without exposing private `email`, `phone`, `address`, or `pinCode` on unauthenticated GET endpoints.

---

## 8. Inventory Management & Known Limitations
- Inspecting the local MongoDB configuration (`mongod.cfg` and `admin.command({ hello: 1 })`) confirmed the local server runs as a **standalone** instance (`replicaSet=false`), which does not support multi-document ACID transactions.
- To prevent partial stock updates on failed orders, `orderService.ts` pre-validates all item stocks, applies atomic conditional updates (`Product.findOneAndUpdate({ _id, stock: { $gte: qty } }, { $inc: { stock: -qty } })`), and rolls back any already-decremented items via compensation `$inc: { stock: +qty }` if a subsequent item or order insert fails.
- **Known Limitations:**
  1. Standalone MongoDB compensation relies on application-level rollback rather than multi-document ACID transactions (which require a MongoDB replica set in production).
  2. Public guest order lookup (`GET /api/orders/:id`) relies on unguessable MongoDB ObjectIds/order numbers and masks PII rather than user login, as authentication is out of MVP scope.
  3. Frontend (`client/`) still uses local mock data until Phase 4 integration.
