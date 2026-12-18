# FitCart — Phase 4 Full-Stack Integration Report

## 1. Overview
Phase 4 connects the React + TypeScript storefront (`client/`) to the Express + MongoDB REST API (`server/`), replacing runtime mock product arrays and `sessionStorage` fake orders with live database persistence while keeping the Phase 2 visual design and business rules intact.

---

## 2. Frontend-Backend Architecture & Request Flow

```mermaid
flowchart LR
    U["Shopper Browser"] --> UI["React SPA (Vite :5173)"]
    UI -->|"VITE_API_BASE_URL (http://localhost:5000/api)"| API["Express REST API (:5000)"]
    API -->|"Mongoose ODM"| DB[("MongoDB (fitcart)")]
    DB -->|"Products & Orders"| API
    API -->|"JSON Envelope + Status"| UI
```

### Complete Full-Stack Checkout & Confirmation Sequence
```mermaid
sequenceDiagram
    actor User as Shopper
    participant UI as React Checkout & Confirmation
    participant Cart as CartContext (localStorage)
    participant API as Express /api/orders
    participant DB as MongoDB (products, orders)

    User->>UI: Enter delivery details & click Place Order
    UI->>UI: Validate fields (Zod-aligned rules) & disable button
    UI->>API: POST /api/orders (customer, productId, quantity, paymentMethod)
    API->>DB: Query active Products by _id
    DB-->>API: Authoritative prices & stock
    API->>API: Merge duplicates, compute paise totals & delivery fee
    API->>DB: Atomic stock decrement + insert Order (with rollback on error)
    DB-->>API: Saved Order document
    API-->>UI: 201 Created (orderNumber, totals, snapshots, safe customer DTO)
    UI->>Cart: clearCart() ONLY after 201 success
    UI->>User: Navigate to /order-confirmation/:orderId
    Note over UI,API: Browser refresh on /order-confirmation/:orderId
    UI->>API: GET /api/orders/:id
    API->>DB: Order.findById(id)
    DB-->>API: Persisted Order document
    API-->>UI: 200 OK (safe order confirmation DTO)
```

---

## 3. API Service Layer (`client/src/services/`)
- **`api.ts`:** Centralizes `fetch` requests against `VITE_API_BASE_URL` (`http://localhost:5000/api`), enforces a `10s` default request timeout via `AbortController`, supports external abort signals for stale-request cancellation, parses JSON envelopes safely, and throws typed `ApiError` instances without exposing stack traces.
- **`productService.ts`:** Implements `getAllProducts`, `getProductById`, `searchProducts`, and `getProductsByCategory`. Maps backend `_id` to `Product.id`, preserves `sku`, maps `sort` values (`price-asc` -> `price_asc`), and resolves `image` keys to bundled local assets.
- **`orderService.ts`:** Implements `createOrder` (sending only `customer`, `items: [{ productId, quantity }]`, and `paymentMethod`, never client totals) and `getOrderById`.

---

## 4. Data Flows & Mapping Summary

| Concept | Phase 2 (Mock Frontend) | Phase 3 (Backend/DB) | Phase 4 Integration Mapping |
| :--- | :--- | :--- | :--- |
| **Product ID** | `id: "fc-str-001"` | `_id` (ObjectId) + `sku: "fc-str-001"` | Backend `_id` -> `Product.id`, `sku` preserved for `localStorage` migration |
| **Image Field** | `imageUrl` (Vite import) | `image` (`"adjustable-dumbbells.jpg"`) | `resolveProductImage(raw.image)` -> bundled asset or fallback SVG |
| **Customer Street** | `street` | `address` | `orderService` maps `street` -> `address` in `POST /api/orders` |
| **Currency Units** | Whole INR (`₹`) | INR on wire, integer paise internally | Direct INR match; zero double multiplication/division |
| **Order ID** | `FC-DEMO-...` (`sessionStorage`) | `_id` + `orderNumber` (`FC-YYYYMMDD-XXXXXXXX`) | Routes use `/order-confirmation/:orderId` (`_id`) backed by `GET /api/orders/:id` |

---

## 5. Product Image Mapping Strategy (`client/src/utils/productImages.ts`)
- Maps each stable backend `image` key (e.g., `adjustable-dumbbells.jpg`, `foam-roller.svg`) to its Vite-imported local asset so production builds (`vite build`) resolve hashed bundle URLs automatically.
- Unknown or missing image keys resolve to `product-fallback.svg`, and `<img onError>` guards against runtime load failures.

---

## 6. Cart Synchronization & `localStorage` Migration
- `CartContext.tsx` reads persisted cart items on startup via `readRawStoredCart` (without requiring static mock data) so cart items stay preserved if the backend is temporarily unreachable.
- When the catalog API responds, `reconcileCartWithCatalog` matches stored items by `_id`, `sku`, or `slug`—seamlessly migrating Phase 2 SKU-based items to live MongoDB ObjectIds, refreshing prices/stock, clamping quantities to current stock, removing unavailable/discontinued items, and displaying clear dismissal notices on `/cart`.

---

## 7. Environment Configuration & Error Handling
- `client/.env.local` (gitignored) sets `VITE_API_BASE_URL=http://localhost:5000/api`; `client/.env.example` documents the variable name only.
- Loading skeletons, retry buttons (`Home`, `Products`, `ProductDetails`, `OrderConfirmation`), inline validation errors (`Checkout`), duplicate-submit locking, and `409 Conflict` stock preservation are implemented across all views.

---

## 8. Integration Issues Encountered, Root Causes & Fixes
1. **React 19 ESLint `react-hooks/set-state-in-effect` errors:** Calling `setState` synchronously inside `useEffect` (for loading flags or syncing `urlSearch`) failed ESLint v10 + `eslint-plugin-react-hooks` v7. **Fix:** Derived `isLoading` by comparing `loadedKey !== currentQueryKey` and synced `urlSearch` / `prevId` using React's state-during-render pattern.
2. **Phase 2 SKU vs MongoDB ObjectId in persisted `localStorage`:** Old cart rows stored `fc-str-001` as `id`, which would fail `POST /api/orders` ObjectId validation. **Fix:** Preserved `sku` on the backend `Product` schema and matched `id`, `sku`, and `slug` during `reconcileCartWithCatalog`.
3. **Cart migration test fixture inheriting `sku`:** Spreading `...sampleSecond` into a discontinued test item copied `sku: 'fc-acc-005'`, causing `reconcileCartWithCatalog` to match it. **Fix:** Set explicit `sku: 'discontinued-sku'` and `slug: 'discontinued-item'` on the discontinued test fixture.
4. **Checkout `"Invalid productId format"` under React 19 `<StrictMode>`:** `hasAttemptedInitialSync` blocked remount catalog reconciliation after `<StrictMode>` aborted the first mount's fetch, leaving legacy `fc-str-001` SKUs in `localStorage`. **Fix:** Documented in full in `docs/DEBUGGING_REPORT.md` (completed-sync tracking + Checkout pre-submit reconciliation + `isValidObjectId` guard).

---

## 9. Actual Verification Results
- **Client Checks (`client/`):**
  - `npx tsc -b`: Passed (`0` errors)
  - `npm run lint`: Passed (`0` errors, `0` warnings)
  - `npm test`: **3 test files passed, 19 tests passed** (using mocked `fetch` HTTP responses)
  - `npm run build`: Passed (`dist/` built in `386ms`)
- **Server Checks (`server/`):**
  - `npm run lint`: Passed (`0` errors, `0` warnings)
  - `npm test`: **3 test files passed, 19 tests passed** against `fitcart_test`
  - `npm run build`: Passed (`0` errors)
- **Live HTTP E2E Check (`node dist/server.js` against `fitcart_test`):**
  - `GET /api/health` -> `database: "connected"`
  - `GET /api/products` -> `count: 20`
  - `POST /api/orders` (2 × ₹899) -> `FC-20261218-CC8D6135`, `totalAmount: 1897` (₹1,798 + ₹99 delivery), stock updated `22 -> 20`
  - `GET /api/orders/:id` -> matched `orderNumber`
  - Out-of-stock `POST /api/orders` -> `409 Conflict`
- **Live Browser Verification:** Could not connect Chrome DevTools MCP (`DevToolsActivePort` missing / Chrome remote debugging disabled on host); manual interactive browser walkthrough is required by the user.

---

## 10. Remaining Limitations
- Live interactive browser screenshots and manual UI verification are pending user execution with Chrome running.
- Real payments, authentication, and admin CRUD remain out of MVP scope.
