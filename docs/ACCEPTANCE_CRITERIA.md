# FitCart — Acceptance Criteria

This document defines measurable, testable acceptance criteria for every user story (`US-01` to `US-12`) using the **Given-When-Then** format, covering **positive**, **negative**, and **boundary** conditions.

---

## US-01: Browse Responsive Product Listing

- **AC-01.1 (Positive — Display Products):**  
  **Given** active products exist in the MongoDB `products` collection,  
  **When** the user visits the FitCart home/catalog page,  
  **Then** all active products are rendered with their image, name, category, price, and stock indicator.

- **AC-01.2 (Positive — Responsive Layout):**  
  **Given** the user opens the product listing page on mobile (`375px`), tablet (`768px`), or desktop (`1280px`),  
  **When** the layout renders,  
  **Then** product cards adapt smoothly (1 column on small mobile, 2–3 on tablet, 3–4 on desktop) with no horizontal overflow.

- **AC-01.3 (Negative — API Failure):**  
  **Given** the backend product API is unavailable or returns a `500` error,  
  **When** the user loads the product listing page,  
  **Then** a clear, user-friendly error message is displayed instead of a blank screen or crash.

- **AC-01.4 (Boundary — Empty Catalog):**  
  **Given** the `products` collection returns `0` products,  
  **When** the listing page finishes loading,  
  **Then** an empty-state message (e.g., `"No products available right now."`) is displayed.

---

## US-02: View Product Details

- **AC-02.1 (Positive — Valid Product):**  
  **Given** a product with a valid ID exists in the database,  
  **When** the user clicks that product card or navigates to `/products/:id`,  
  **Then** the product details page displays its image, name, category, brand, description, specifications, price, and remaining stock count.

- **AC-02.2 (Negative — Product Not Found):**  
  **Given** a user navigates to `/products/:id` with a non-existent or invalid product ID,  
  **When** the frontend requests `GET /api/products/:id`,  
  **Then** the API returns `404` (or `400` for malformed ID) and the UI displays a `"Product not found"` message with a link back to the catalog.

- **AC-02.3 (Boundary — Out-of-Stock Product):**  
  **Given** a product has `stock = 0`,  
  **When** the user views its product details page,  
  **Then** an `"Out of Stock"` badge is shown and the **Add to Cart** button is disabled.

---

## US-03: Search Products by Keyword

- **AC-03.1 (Positive — Matching Keyword):**  
  **Given** products such as `"Neoprene Dumbbell"` and `"Leather Lifting Belt"` exist,  
  **When** the user searches for `"dumbbell"` (case-insensitive),  
  **Then** only products whose name or description matches `"dumbbell"` are displayed.

- **AC-03.2 (Negative — No Matches):**  
  **Given** no products match the search term `"treadmill"`,  
  **When** the user executes the search,  
  **Then** an empty-results message (e.g., `"No products match your search."`) is shown along with an option to clear the search.

- **AC-03.3 (Boundary — Whitespace / Cleared Search):**  
  **Given** the user enters only spaces or clears a previous search input,  
  **When** the search is updated,  
  **Then** leading/trailing spaces are trimmed and clearing the input restores the full/currently filtered product list.

---

## US-04: Filter Products by Category

- **AC-04.1 (Positive — Specific Category):**  
  **Given** products across multiple categories exist,  
  **When** the user selects the `"Gym Gloves"` category filter,  
  **Then** only products belonging to `"Gym Gloves"` are displayed.

- **AC-04.2 (Positive — Combined Search and Category):**  
  **Given** the user has selected `"Resistance Bands"` and typed `"heavy"` in the search bar,  
  **When** results refresh,  
  **Then** only products in `"Resistance Bands"` matching `"heavy"` are displayed.

- **AC-04.3 (Boundary — Reset to All Categories):**  
  **Given** a specific category filter is active,  
  **When** the user selects `"All"` (or clears the filter),  
  **Then** products from all fitness categories are displayed again.

---

## US-05: Add Product to Cart

- **AC-05.1 (Positive — New Item Added):**  
  **Given** a product with `stock >= 1` is not yet in the cart,  
  **When** the user clicks **Add to Cart**,  
  **Then** a single row for that product is added to the cart with `quantity = 1` and the cart count increases by `1`.

- **AC-05.2 (Positive — Adding Same Product Increases Quantity / No Duplicate Rows):**  
  **Given** `"FitCart Steel Water Bottle"` (`stock = 10`) is already in the cart with `quantity = 1`,  
  **When** the user clicks **Add to Cart** for the same product again,  
  **Then** the existing cart row's quantity increases to `2`, and **duplicate cart rows for the same product must NOT be created**.

- **AC-05.3 (Negative — Exceeding Available Stock):**  
  **Given** a product has `stock = 3` and the cart already contains `quantity = 3` of that product,  
  **When** the user tries to click **Add to Cart** again,  
  **Then** the quantity remains `3`, no duplicate row is added, and a clear stock-limit message is shown.

- **AC-05.4 (Negative — Out-of-Stock Item):**  
  **Given** a product has `stock = 0`,  
  **When** the user views the listing or details page,  
  **Then** the item cannot be added to the cart.

---

## US-06: Update Cart Item Quantities

- **AC-06.1 (Positive — Increment and Decrement):**  
  **Given** a cart item has `quantity = 2` and `stock = 5`,  
  **When** the user clicks `+` (increment), the quantity becomes `3`;  
  **And when** the user clicks `-` (decrement), the quantity becomes `2`.

- **AC-06.2 (Boundary — Minimum Quantity Rule):**  
  **Given** a cart item has `quantity = 1`,  
  **When** the user attempts to decrease the quantity below `1`,  
  **Then** the quantity **cannot be less than 1** (the decrement button is disabled at `1`, or invalid manual input `< 1` is rejected/reset to `1`; item deletion requires clicking Remove).

- **AC-06.3 (Boundary — Maximum Stock Rule):**  
  **Given** a cart item has `stock = 4` and `quantity = 4`,  
  **When** the user attempts to increase the quantity to `5`,  
  **Then** the quantity **cannot exceed available stock** (`4`), the increment action is blocked, and a stock-limit notice is displayed.

- **AC-06.4 (Negative — Non-Numeric or Fractional Input):**  
  **Given** a quantity input field is provided,  
  **When** a user enters `0`, `-2`, `"abc"`, or `1.5`,  
  **Then** the invalid value is rejected and only valid integer quantities between `1` and `stock` are accepted.

---

## US-07: Remove Item from Cart

- **AC-07.1 (Positive — Remove Single Item):**  
  **Given** the cart contains two different products,  
  **When** the user clicks **Remove** on one product,  
  **Then** that product row is removed immediately, the other item remains intact, and cart count and totals recalculate.

- **AC-07.2 (Boundary — Remove Last Remaining Item):**  
  **Given** the cart contains only one item,  
  **When** the user clicks **Remove**,  
  **Then** the cart becomes empty (`0` items), an empty-cart message is displayed, and the checkout button is disabled or blocked.

---

## US-08: View Dynamic Cart Count, Subtotal, and Total

- **AC-08.1 (Positive — Dynamic Cart Count):**  
  **Given** the cart contains Product A (`quantity = 2`) and Product B (`quantity = 3`),  
  **When** the header/cart badge renders,  
  **Then** the cart count updates dynamically to display `5` total units.

- **AC-08.2 (Positive — Subtotal, Shipping, and Total Calculation):**  
  **Given** Product A costs `$20.00` (`qty = 2`, line total `$40.00`) and Product B costs `$15.00` (`qty = 1`, line total `$15.00`),  
  **When** the cart summary calculates totals,  
  **Then** `subtotal` is `$55.00`, `shippingFee` is `$5.99` (since subtotal `< $75.00`), and `total` is `$60.99`.

- **AC-08.3 (Boundary — Free Shipping Threshold):**  
  **Given** the cart `subtotal` reaches exactly `$75.00` or higher,  
  **When** the summary recalculates,  
  **Then** `shippingFee` becomes `$0.00` and `total` equals `subtotal`.

- **AC-08.4 (Boundary — Empty Cart Totals):**  
  **Given** the cart has `0` items,  
  **When** the cart summary renders,  
  **Then** cart count is `0`, `subtotal` is `$0.00`, `shippingFee` is `$0.00`, and `total` is `$0.00`.

---

## US-09: Fill and Validate Checkout Form

- **AC-09.1 (Negative — Empty Cart Blocked from Checkout):**  
  **Given** the user's cart is empty (`0` items),  
  **When** the user attempts to proceed to `/checkout` or submit checkout,  
  **Then** **empty carts cannot proceed to checkout**; the user is blocked with a message prompting them to add items first.

- **AC-09.2 (Positive — Valid Checkout Details):**  
  **Given** the cart has at least one valid item,  
  **When** the user fills valid `fullName`, `email`, `phone`, `street`, `city`, `state`, `postalCode`, `country`, and selects a mock payment method (`Mock Card` or `Cash on Delivery`),  
  **Then** form validation passes and checkout submission proceeds.

- **AC-09.3 (Negative — Invalid Checkout Details Rejected):**  
  **Given** the user leaves required fields blank, enters an invalid email (e.g., `"user@invalid"`), or enters an invalid phone/postal code,  
  **When** the user clicks **Place Order**,  
  **Then** **invalid checkout details are rejected**, field-level validation errors are displayed clearly, and no API order request is sent.

---

## US-10: Place a Mock Order with Server-Verified Totals

- **AC-10.1 (Positive — Successful Order Creation & Unique Order ID):**  
  **Given** a valid checkout payload is sent to `POST /api/orders` for in-stock products,  
  **When** the server processes the request,  
  **Then** the server responds with `201 Created`, generates a **unique `orderNumber`** (e.g., `FC-20261218-XXXX`), sets mock payment/order statuses (`Confirmed`), and returns the saved order document.

- **AC-10.2 (Security/Integrity — Server-Side Price Calculation):**  
  **Given** a client request attempts to tamper with prices or sends items containing only `{ productId, quantity }`,  
  **When** `POST /api/orders` executes on the Express backend,  
  **Then** **product prices must be calculated by the server** directly from the MongoDB `products` collection (`unitPrice`, `lineTotal`, `subtotal`, `shippingFee`, `totalAmount`), ignoring any client-supplied price fields.

- **AC-10.3 (Negative — Insufficient Stock on Server):**  
  **Given** a product has `stock = 2` in MongoDB and a checkout request asks for `quantity = 5`,  
  **When** `POST /api/orders` is called,  
  **Then** the server rejects the order with `400 Bad Request` (or `409 Conflict`), does not create an order, and returns a clear stock error message.

- **AC-10.4 (Negative — Invalid Product ID or Empty Items Array):**  
  **Given** `POST /api/orders` receives an empty `items` array, `quantity < 1`, or a non-existent `productId`,  
  **When** server validation runs,  
  **Then** the server rejects the request with `400 Bad Request` or `404 Not Found` and saves nothing to the database.

---

## US-11: Receive Order Confirmation

- **AC-11.1 (Positive — Order Confirmation Display):**  
  **Given** `POST /api/orders` succeeds and returns `201 Created`,  
  **When** the user is navigated to the Order Confirmation page (`/order-confirmation/:id`),  
  **Then** the page displays the unique `orderNumber`, order date, customer shipping address, itemized list with server-calculated prices, subtotal, shipping fee, total, and mock payment/delivery status, and the shopping cart is cleared.

- **AC-11.2 (Positive — Reloading Confirmation Page):**  
  **Given** an order has been saved in MongoDB,  
  **When** the user refreshes `/order-confirmation/:id`,  
  **Then** the frontend fetches `GET /api/orders/:id` and renders the exact persisted order details.

- **AC-11.3 (Negative — Unknown Order ID):**  
  **Given** a user visits `/order-confirmation/invalid-or-missing-id`,  
  **When** `GET /api/orders/:id` fails with `400` or `404`,  
  **Then** the UI displays an `"Order not found"` message and a button to return to the store.

---

## US-12: Persist Products and Orders in the Database

- **AC-12.1 (Positive — Product Persistence & Stock Decrement):**  
  **Given** a product starts with `stock = 10` in MongoDB and an order is placed for `quantity = 2`,  
  **When** the order is confirmed,  
  **Then** the order document is stored in the `orders` collection and the product's `stock` in the `products` collection is updated to `8`.

- **AC-12.2 (Positive — Persistence Across Restarts):**  
  **Given** products and orders are saved in MongoDB,  
  **When** the Express server restarts or the browser refreshes,  
  **Then** all products (with updated stock) and previously created orders remain available via `GET /api/products` and `GET /api/orders/:id`.
