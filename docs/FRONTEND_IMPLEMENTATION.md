# FitCart — Phase 2 Frontend Implementation

## 1. Overview
Phase 2 delivers the FitCart client storefront built with **React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, and Lucide React**, powered by a 20-product local mock catalog and local demo order simulation. No backend APIs or MongoDB connections are implemented in this phase.

---

## 2. Components and Responsibilities

| Component / File | Responsibility |
| :--- | :--- |
| `src/components/Navbar.tsx` | Sticky header with delivery announcement bar (`₹1,999+` free delivery / `₹99` flat), `FITCART` wordmark, navigation links (`Home`, `Shop`, `Categories` dropdown), expandable header search bar, dynamic shopping bag badge, and mobile hamburger drawer. |
| `src/components/Footer.tsx` | Brand summary, quick navigation links, category links, customer support hours/email, and Phase 2 demo notice. |
| `src/components/ProductCard.tsx` | Displays product photo on light grey (`bg-neutral-100`) backdrop, fallback image handling, category label, name, INR price, in-bag count, low-stock/out-of-stock badges, and stock-aware **Add to Cart** button. |
| `src/components/CategoryCard.tsx` | Image-backed category tile navigating to `/products?category=<name>`. |
| `src/components/QuantitySelector.tsx` | Accessible `-` / `+` quantity stepper enforcing `1 <= quantity <= maxStock`. |
| `src/components/OrderSummary.tsx` | Renders item count, subtotal, free-delivery progress banner, delivery charge, grand total, and action slot for Cart/Checkout pages. |

### Pages
- `src/pages/Home.tsx`: Hero banner (`BUILT FOR THE GRIND.`), 5-card **Shop by Category** grid, 8 **Featured Equipment** cards, promotional banner, and 3 customer benefit cards.
- `src/pages/Products.tsx`: 4-column desktop / 3-column tablet / 2-column mobile grid with combined case-insensitive name search, category filter pills, price sorting (`Featured`, `Low to High`, `High to Low`), dynamic count, clear filters button, and empty-results state.
- `src/pages/ProductDetails.tsx`: Dynamic `/products/:id` view with large product frame, stock status, quantity selector capped at remaining stock, specifications table, related category products, back button, and invalid-ID 404 handling.
- `src/pages/Cart.tsx`: Cart item list with unit prices, line totals, quantity stepper, remove button, empty-bag screen, and `OrderSummary`.
- `src/pages/Checkout.tsx`: Two-column desktop / stacked mobile checkout form with inline validation, empty-cart guard, mock payment selection (`Mock Card` / `Cash on Delivery`), and demo checkout disclaimer.
- `src/pages/OrderConfirmation.tsx`: Displays mock order reference (`FC-DEMO-YYYYMMDD-XXXX`), demo status badge, itemized breakdown, delivery details, and **Continue Shopping** button.
- `src/pages/NotFound.tsx`: Fallback 404 page for unknown routes.

---

## 3. React Router Implementation
Configured in `src/App.tsx` using `BrowserRouter` and `Routes`:
- `/` -> `Home`
- `/products` -> `Products` (reads/syncs `category` and `search` URL query parameters)
- `/products/:id` -> `ProductDetails`
- `/cart` -> `Cart`
- `/checkout` -> `Checkout`
- `/order-confirmation/:orderRef` -> `OrderConfirmation`
- `*` -> `NotFound`

A `ScrollToTop` helper scrolls to `(0, 0)` on pathname navigation.

---

## 4. Cart State Management
- Implemented via `CartContext` (`src/context/CartContext.tsx` & `src/context/cartContextInstance.ts`) and consumed through `useCart` (`src/hooks/useCart.ts`).
- Persists cart items in `localStorage` under `fitcart_cart_v1`.
- On initial load, `parseStoredCart` safely parses JSON, ignores malformed entries, drops items no longer in the catalog or out of stock, merges duplicate IDs, and clamps quantities to current `stock`.

---

## 5. Cart Calculations & Delivery Rules
Pure calculation and mutation helpers live in `src/utils/cartUtils.ts`:
- **Currency Adaptation (INR):** Phase 1 documented a threshold-based free delivery rule (`$75+` free / `$5.99` standard). For Phase 2's Indian Rupee catalog, this rule is implemented as **Free delivery on orders `₹1,999` and above, otherwise a flat `₹99` delivery charge**.
- **Empty Cart Rule:** Empty carts return `0` for `itemCount`, `subtotal`, `deliveryCharge`, and `totalAmount`.
- **No Duplicate Rows:** `addCartItem` increments an existing product's `quantity` rather than adding a duplicate row.
- **Quantity Bounds:** `updateCartItemQuantity` rejects non-integers, values `< 1`, and values `> product.stock`.

---

## 6. Mock Data Handling
- `src/data/products.ts` exports 20 fitness products across 5 categories (`Strength Training`, `Gym Accessories`, `Recovery and Mobility`, `Yoga and Fitness`, `Bags and Hydration`).
- Includes both low-stock (`stock: 6`) and out-of-stock (`stock: 0` on `7mm Neoprene Compression Knee Sleeves (Pair)`) items so stock boundaries are visible in the UI.
- Product and banner assets are stored locally in `src/assets/images/` (13 generated `.jpg` photos + 9 cohesive studio `.svg` product illustrations + `product-fallback.svg` via `onError`).
- `src/services/mockOrderService.ts` simulates asynchronous order creation in browser `sessionStorage` and generates `FC-DEMO-...` references.

---

## 7. Form Validation
Implemented in `src/utils/validation.ts`:
- Trims leading/trailing whitespace before validating.
- Validates required `fullName`, `email` format, 10-digit Indian mobile `phone` (supports optional `+91` / `91` / `0` prefix), `street`, `city`, `state`, and 6-digit Indian `pinCode` (`/^[1-9][0-9]{5}$/`).
- Displays field-level inline errors and blocks submission if any field fails or the cart is empty.

---

## 8. Responsive Design
Tailwind CSS mobile-first grid and utility breakpoints cover target viewports:
- **Mobile (`375px`):** Hamburger navigation drawer, 2-column product grid (`grid-cols-2`), vertically stacked Product Details, Cart, and Checkout layouts.
- **Tablet (`768px`):** 2-column Category cards (`sm:grid-cols-2`), 3-column Product grid (`md:grid-cols-3`).
- **Laptop (`1024px`) & Desktop (`1440px`):** Full horizontal navigation with Categories dropdown, 5-column Category row (`lg:grid-cols-5`), 4-column Product grid (`lg:grid-cols-4`), and 2-column Cart/Checkout summary layouts.

---

## 9. Verification & Test Results

### Automated Checks (Observed Output)
Executed inside `client/` after final code and test edits:
- **`npx tsc -b`**: Exited with code `0` (0 TypeScript errors).
- **`npm run lint` (`eslint .`)**: Exited with code `0` (0 errors, 0 warnings).
- **`npm test` (`vitest run`)**: **3 test files passed, 18 tests passed**:
  - `src/tests/validation.test.ts`: 4 tests passed (whitespace handling, `+91` phone support, required fields, invalid email/phone/PIN rejection).
  - `src/tests/cartUtils.test.ts`: 8 tests passed (empty cart totals, delivery charge below/at threshold, duplicate row prevention, stock caps, `< 1` / fractional rejection, item removal, corrupt `localStorage` recovery).
  - `src/tests/storefront.test.tsx`: 6 tests passed (Home render, combined search + category + clear filters, Product Details + out-of-stock + invalid ID, dynamic cart badge + single-row merge, empty cart checkout block, full validated checkout -> demo confirmation -> cart cleared).
- **`npm run build` (`tsc -b && vite build`)**: Exited with code `0` (`dist/` built in 463ms).

### Live Browser Verification Status
- **Not Completed (Environment Blocked):** Attempted to connect the browser verification agent to `http://localhost:5173/`, which failed with `Could not find DevToolsActivePort for chrome at C:\Users\anges\AppData\Local\Google\Chrome\User Data\DevToolsActivePort (ENOENT)`. Live Chrome visual inspection and screenshots at `375px`, `768px`, `1024px`, and `1440px` remain pending until Chrome remote debugging is enabled (`chrome://inspect/#remote-debugging`) or tested manually in your browser.

---

## 10. Known Limitations (Phase 2 Scope)
1. **Mock Catalog & Orders Only:** Products live in `src/data/products.ts` and demo orders live only in browser `sessionStorage`; no MongoDB persistence exists yet.
2. **Stock Decrement Simulation:** Because `PRODUCTS` is a static frontend array, completing a demo order clears the cart but does not mutate static product stock counts across reloads.
3. **No Authentication / Real Payments:** Guest demo checkout only (`Mock Card` / `Cash on Delivery`).
4. **Live Chrome Visual Inspection Pending:** Automated jsdom/RTL tests passed, while live Chrome DevTools inspection was blocked by missing Chrome remote debugging port.
