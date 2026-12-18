# FitCart — Phase 3 API Test Report

## 1. Test Environment
- **Test Runner:** Vitest `v5.1.2` + Supertest
- **Test Database:** `mongodb://127.0.0.1:27017/fitcart_test` (strictly isolated from development database `fitcart`)
- **Static Checks:** ESLint (`npm run lint`) and TypeScript compiler (`npm run build` / `tsc`)

---

## 2. Actual Automated Execution Results
Executed inside `server/`:

- **`npm run lint` (`eslint .`):** Passed (`0` errors, `0` warnings).
- **`npm test` (`vitest run`):** **3 test files passed, 19 tests passed** (`2.39s`, zero Mongoose warnings):
  1. `src/tests/calculateTotals.test.ts` (**4 tests passed**):
     - `₹1,998` subtotal -> `₹99` delivery -> `₹2,097` total (`199800` / `9900` / `209700` paise)
     - `₹1,999` subtotal -> `₹0` delivery -> `₹1,999` total
     - `₹2,000` subtotal -> `₹0` delivery -> `₹2,000` total
     - `generateOrderNumber()` uniqueness and format (`FC-YYYYMMDD-XXXXXXXX`)
  2. `src/tests/health.test.ts` (**1 test passed**):
     - `GET /api/health` returns `503` when MongoDB is disconnected
  3. `src/tests/api.test.ts` (**14 tests passed**):
     - `GET /api/health` returns `200` and `{ success: true, database: 'connected' }`
     - Unknown route returns `404`
     - `GET /api/products` returns all 20 seeded products
     - `GET /api/products/:id` returns product for valid ObjectId, `400` for malformed ID, `404` for unknown ID
     - Search (`search=DUMBBELL`), category filter (`Strength Training`), combined filter (`Gym Accessories` + `gloves`), and empty-match search (`[]`, `count: 0`)
     - Sorting by `price_asc` and `price_desc`
     - Valid order creation (`201`), unique `orderNumber`, stock decrement, DB persistence, and `GET /api/orders/:id` safe confirmation (verifying raw `email`/`phone`/`address` PII omitted)
     - Client-side price tampering ignored (`unitPrice: 1`, `subtotal: 1`, `totalAmount: 1` overridden by MongoDB price)
     - Duplicate `productId` merging and rejection when merged quantity exceeds stock (`409`)
     - Delivery boundary tests via `POST /api/orders` (`1998 -> 99`, `1999 -> 0`, `2000 -> 0`)
     - Validation & security rejections: empty cart (`400`), missing customer (`400`), invalid email (`400`), invalid phone (`400`), invalid PIN (`400`), invalid `productId` (`400`), unknown product (`404`), quantity `0` / `-2` / `1.5` (`400`), out-of-stock (`409`), `$gt` NoSQL operator injection (`400`)
     - Multi-item rollback verification when second item lacks stock (`409`, first item's stock restored)
     - `GET /api/orders/:id` returns `400` for malformed ID and `404` for unknown ID
- **`npm run build` (`tsc`):** Passed (`0` errors).

---

## 3. Live Seeding & HTTP Smoke Verification
- **`npm run seed` (Run 1):** Connected to `fitcart` (`replicaSet=false`), inserted `20`, updated `0`, total products in DB: `20`.
- **`npm run seed` (Run 2):** Connected to `fitcart` (`replicaSet=false`), inserted `0`, updated `20`, total products in DB: `20`.
- **Compiled Server HTTP Smoke Test (`node dist/server.js`):**
  - `GET http://127.0.0.1:5000/api/health` -> `{"success":true,"message":"FitCart API is running","database":"connected"}`
  - `GET http://127.0.0.1:5000/api/products` -> `count: 20`

---

## 4. Postman Collection Verification
- Created `docs/FitCart-API.postman_collection.json` with `baseUrl`, `productId`, and `orderId` variables.
- Manual GUI execution inside the Postman desktop app has **not** been claimed or run by the agent; import the collection in Postman following the instructions in `README.md` to test manually.
