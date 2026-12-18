# FitCart — System Architecture

## 1. High-Level System Architecture
FitCart uses a **three-tier client-server architecture** separating presentation, business logic, and data persistence:

1. **Presentation Layer (Frontend — `client/`):** A Single-Page Application built with **React + TypeScript + Vite + Tailwind CSS**. It renders the storefront UI, manages cart state (`CartContext` + `localStorage`), validates forms, and communicates with the backend through a centralized API service layer (`services/api.ts`, `productService.ts`, `orderService.ts`).
2. **Application Layer (Backend — `server/`):** A RESTful API built with **Node.js + Express.js + TypeScript + Zod**. It validates inputs, escapes search queries, fetches authoritative prices from MongoDB, computes totals in integer paise, updates stock atomically with rollback compensation, and protects customer PII on order retrieval.
3. **Data Layer (Database):** **MongoDB** paired with **Mongoose** ODM (`fitcart` for development, `fitcart_test` for isolated API testing).

```mermaid
flowchart LR
    U["Shopper Browser"] -->|"UI Interaction (:5173)"| FE["Frontend: React + TypeScript + Vite"]
    FE -->|"REST JSON (VITE_API_BASE_URL :5000/api)"| API["Backend: Node.js + Express.js REST API"]
    API -->|"Mongoose ODM Queries"| DB[("Database: MongoDB (fitcart)")]
    DB -->|"Documents (Products & Orders)"| API
    API -->|"JSON Envelope & Status Codes"| FE
```

---

## 2. Frontend Architecture
The frontend lives inside `client/src/` and follows a modular component-based architecture:

- **Pages (`pages/`):** `Home`, `Products`, `ProductDetails`, `Cart`, `Checkout`, `OrderConfirmation`, `NotFound`.
- **Components (`components/`):** `Navbar`, `Footer`, `ProductCard`, `CategoryCard`, `QuantitySelector`, `OrderSummary`.
- **State Management (`context/` & `hooks/`):**
  - `CartContext` + `useCart` manage cart items, persist to `localStorage`, reconcile Phase 2 SKUs or stale prices/stock against `GET /api/products`, and enforce `1 <= qty <= stock`.
- **API Service Layer (`services/`):**
  - `api.ts`: Centralized `fetch` wrapper with timeout, abort-signal cancellation, and structured `ApiError` handling.
  - `productService.ts`: Fetches and maps MongoDB products (`_id` -> `id`, `image` key -> Vite-bundled asset URL).
  - `orderService.ts`: Submits checkout payloads (`POST /api/orders`) and fetches persisted confirmations (`GET /api/orders/:id`).
- **Types & Utilities (`types/`, `utils/`):** TypeScript interfaces, `cartUtils.ts`, `formatCurrency.ts`, `validation.ts`, and `productImages.ts`.

---

## 3. Backend Architecture
The backend lives inside `server/src/` and follows a **layered architecture**:

1. **Routes (`routes/`):** Maps `/api/health`, `/api/products`, and `/api/orders` to validation middleware and controllers.
2. **Validators & Middleware (`validators/`, `middleware/`):** Zod validation (`productValidator`, `orderValidator`), NoSQL `$` operator blocking (`validateRequest`), `notFound` (`404`), and centralized `errorHandler`.
3. **Controllers (`controllers/`):** Thin HTTP adapters returning standardized JSON envelopes.
4. **Services (`services/`):** Business rules—regex-escaped search/filter/sort (`productService`), duplicate `productId` merging, integer paise calculations, atomic stock updates with rollback, and safe order projections (`orderService`).
5. **Models (`models/`):** Mongoose `Product` and `Order` schemas with indexes and timestamps.
6. **Configuration & Seeding (`config/`, `scripts/`):** Zod-validated environment config (`env.ts`), Mongoose connection (`db.ts`), and idempotent 20-product seeder (`seedProducts.ts`).

---

## 4. Database Architecture
FitCart stores data in two MongoDB collections:

- **`products`:** `sku`, `name`, `slug`, `description`, `price` (INR), `category`, `image` (stable asset key), `stock`, `featured`, `brand`, `specifications`, `isActive`.
- **`orders`:** `orderNumber` (`FC-YYYYMMDD-XXXXXXXX`), embedded `customer` details, embedded `items[]` snapshots (`productId`, `productName`, `unitPrice`, `quantity`, `lineTotal`), `subtotal`, `shippingFee`, `totalAmount`, `paymentMethod`, `paymentStatus`, `orderStatus`.

```mermaid
erDiagram
    PRODUCTS {
        ObjectId _id PK
        String sku
        String name
        String slug
        String description
        Number price
        String category
        String image
        Number stock
        Boolean featured
        String brand
        Boolean isActive
        Date createdAt
        Date updatedAt
    }

    ORDERS {
        ObjectId _id PK
        String orderNumber
        Object customer
        Array items
        Number subtotal
        Number shippingFee
        Number totalAmount
        String paymentMethod
        String paymentStatus
        String orderStatus
        Date createdAt
        Date updatedAt
    }

    ORDER_ITEM {
        ObjectId productId FK
        String productName
        Number unitPrice
        Number quantity
        Number lineTotal
    }

    PRODUCTS ||--o{ ORDER_ITEM : "referenced by productId"
    ORDERS ||--|{ ORDER_ITEM : "embeds 1 or more"
```

---

## 5. Customer Journey
```mermaid
flowchart TD
    A["Visit FitCart Storefront"] --> B["Load Products from Express API"]
    B --> C{"Search, Filter, or Sort?"}
    C -->|"Yes"| D["GET /api/products?search=...&category=...&sort=..."]
    D --> B
    C -->|"No"| E["Click Product -> GET /api/products/:id"]
    E --> F{"In Stock?"}
    F -->|"No"| G["Out of Stock Badge (Button Disabled)"]
    F -->|"Yes"| H["Add to Cart (CartContext + localStorage)"]
    H --> I["Open Cart & Adjust Quantities or Remove Items"]
    I --> J{"Cart Empty?"}
    J -->|"Yes"| K["Checkout Blocked"]
    J -->|"No"| L["Fill Validated Checkout Form"]
    L --> M["POST /api/orders (Server Calculates Totals & Decrements Stock)"]
    M --> N["Clear Cart & Navigate to /order-confirmation/:orderId"]
    N --> O["GET /api/orders/:id on Refresh"]
```

---

## 6. Order Creation Sequence
```mermaid
sequenceDiagram
    actor User as Shopper
    participant UI as React Frontend
    participant API as Express Controller & Service
    participant DB as MongoDB Database

    User->>UI: Fill checkout form & click Place Order
    UI->>UI: Validate form fields & disable button
    UI->>API: POST /api/orders (customer, items, paymentMethod)
    API->>API: Zod validation & unsafe-key check
    API->>DB: Query active Products by productIds
    DB-->>API: Return authoritative prices & stock
    API->>API: Merge duplicates, verify stock, compute totals in paise
    alt Insufficient stock or invalid product
        API-->>UI: 400 / 404 / 409 Error JSON
        UI-->>User: Preserve cart/form & show error
    else All items valid & in stock
        API->>DB: Atomic stock decrement (with rollback on error)
        API->>DB: Insert Order document with unpredictable orderNumber
        DB-->>API: Saved Order document
        API-->>UI: 201 Created (Safe Confirmation DTO)
        UI->>UI: Clear cart state
        UI-->>User: Render Order Confirmation (/order-confirmation/:orderId)
    end
```

---

## 7. Real-World Analogy: How React, Express, and MongoDB Communicate
Think of FitCart like ordering food at a restaurant:
1. **React (The Waiter & Menu):** Displays the live menu fetched from the kitchen, lets you filter dishes, and writes down your selections on a slip (`CartContext`).
2. **Express.js (The Kitchen Manager / Cashier):** Receives your order slip via the REST API, checks kitchen inventory, looks up the **official menu prices**, computes the final bill in integer paise, prints an order confirmation number, and returns a receipt without revealing private diner info publicly.
3. **MongoDB (The Pantry & Accounting Ledger):** Stores all 20 products, current stock counts, and confirmed orders permanently.
