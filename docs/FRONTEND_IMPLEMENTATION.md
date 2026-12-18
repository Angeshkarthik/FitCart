# FitCart — Frontend Implementation (Updated for Phase 4)

## 1. Overview
The FitCart storefront (`client/`) is built with **React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, and Lucide React**. As of Phase 4, runtime product data, search/filtering/sorting, cart stock synchronization, order creation, and persisted order confirmations are integrated with the Express + MongoDB backend API.

---

## 2. Components and Responsibilities

| Component / File | Responsibility |
| :--- | :--- |
| `src/services/api.ts` | Centralized `fetch` client reading `VITE_API_BASE_URL`, enforcing request timeouts (`10s`), supporting `AbortSignal`, and normalizing HTTP/network errors into `ApiError`. |
| `src/services/productService.ts` | `getAllProducts`, `getProductById`, `searchProducts`, `getProductsByCategory`, mapping `_id` -> `id` and backend `image` keys to bundled Vite assets. |
| `src/services/orderService.ts` | `createOrder` (`POST /api/orders` sending only customer details, product IDs, quantities, and payment mode) and `getOrderById` (`GET /api/orders/:id`). |
| `src/utils/productImages.ts` | Maps stable backend image keys (`adjustable-dumbbells.jpg`, `foam-roller.svg`, etc.) to local Vite assets with `product-fallback.svg` fallback. |
| `src/components/Navbar.tsx` | Announcement bar (`₹1,999+` free delivery / `₹99` flat), `FITCART` wordmark, navigation links, expandable search bar, dynamic cart badge, and mobile drawer. |
| `src/components/Footer.tsx` | Brand summary, quick links, category links, customer support info, and copyright. |
| `src/components/ProductCard.tsx` | Product card on neutral grey image backdrop, fallback image handler, INR price, stock/out-of-stock badges, and **Add to Cart** button. |
| `src/components/CategoryCard.tsx` | Image-backed category tile navigating to `/products?category=<name>`. |
| `src/components/QuantitySelector.tsx` | Accessible `-` / `+` stepper enforcing `1 <= quantity <= maxStock`. |
| `src/components/OrderSummary.tsx` | Displays item count, subtotal, free-delivery threshold hint, delivery charge, and grand total. |

### Pages
- `src/pages/Home.tsx`: Fetches live products from `GET /api/products`, renders Hero (`BUILT FOR THE GRIND.`), 5 categories, 8 featured items (with loading skeletons & retry error state), promo banner, and benefits.
- `src/pages/Products.tsx`: Debounced search (`250ms`), category pills, price sorting (`featured`, `price-asc`, `price-desc`), `AbortController` stale-response prevention, loading skeletons, retry state, and empty-results state.
- `src/pages/ProductDetails.tsx`: Fetches `GET /api/products/:id` + related category products, enforces stock-capped quantity selection, handles loading, network retry, `400`/`404` not found, and out-of-stock states.
- `src/pages/Cart.tsx`: Cart item rows, live totals, removal, empty screen, and synchronization notices for price/stock/discontinued items.
- `src/pages/Checkout.tsx`: Validated guest checkout submitting to `POST /api/orders`, duplicate-submit locking, `409` stock error handling, preserving cart & form inputs on failure, and clearing cart only on `201` success.
- `src/pages/OrderConfirmation.tsx`: Displays server-generated `orderNumber`, totals, product snapshots, safe recipient summary, and supports direct URL access / browser refresh via `GET /api/orders/:id`.
- `src/pages/NotFound.tsx`: Fallback 404 page.

---

## 3. Cart State & Phase 2 Migration (`CartContext.tsx` & `cartUtils.ts`)
- Persists cart items in `localStorage` (`fitcart_cart_v1`).
- Reads stored items without static catalog dependency (`readRawStoredCart`) so temporary backend outages never erase a shopper's cart.
- Reconciles stored items against the live backend catalog (`reconcileCartWithCatalog`), migrating Phase 2 SKU-based IDs (`fc-str-001`) to MongoDB ObjectIds, updating prices/stock, and surfacing transparent notices on `/cart`.

---

## 4. Verification & Test Results (Phase 4)
Executed inside `client/` after final Phase 4 edits:
- **`npx tsc -b`:** Passed (`0` errors).
- **`npm run lint` (`eslint .`):** Passed (`0` errors, `0` warnings).
- **`npm test` (`vitest run`):** **3 test files passed, 19 tests passed**:
  - `src/tests/validation.test.ts` (`4/4` passed)
  - `src/tests/cartUtils.test.ts` (`9/9` passed — including SKU migration, price/stock reconciliation, and image key mapping)
  - `src/tests/storefront.test.tsx` (`6/6` passed — using mocked `fetch` HTTP responses covering Home loading/failure, Products search/filter/empty, ProductDetails `404`/out-of-stock, Cart migration/restoration, Checkout success/failure preservation, and persisted OrderConfirmation)
- **`npm run build` (`tsc -b && vite build`):** Passed (`dist/` built in `386ms`).
- **Live Browser Verification:** Chrome DevTools MCP could not connect (`DevToolsActivePort` missing / Chrome remote debugging disabled on host); manual interactive browser verification is noted as pending user review.
