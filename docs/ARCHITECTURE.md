# FitCart — System Architecture

## 1. High-Level System Architecture
FitCart uses a **three-tier client-server architecture** designed for simplicity, maintainability, and clear separation of responsibilities:

1. **Presentation Layer (Frontend):** A Single-Page Application (SPA) built with **React + TypeScript + Vite**. It renders the storefront UI, manages client-side cart state, validates form inputs, and sends HTTP requests to the backend API.
2. **Application Layer (Backend):** A RESTful API built with **Node.js + Express.js**. It receives requests, validates payloads, executes business logic (stock verification, server-side price calculation, unique order ID generation), and handles errors cleanly.
3. **Data Layer (Database):** **MongoDB** paired with **Mongoose** ODM, persisting product catalog records and customer order records.

```mermaid
flowchart LR
    U["Shopper Browser"] -->|"HTTPS / UI Interaction"| FE["Frontend: React + TypeScript + Vite"]
    FE -->|"REST JSON Requests (fetch / axios)"| API["Backend: Node.js + Express.js REST API"]
    API -->|"Mongoose ODM Queries"| DB[("Database: MongoDB")]
    DB -->|"Documents (Products & Orders)"| API
    API -->|"JSON Responses & Status Codes"| FE
```

---

## 2. Frontend Architecture
The frontend lives inside `client/src/` and follows a modular component-based architecture:

- **Pages (`pages/`):** Top-level route views (`HomePage`, `ProductDetailsPage`, `CartPage`, `CheckoutPage`, `OrderConfirmationPage`).
- **Components (`components/`):** Reusable UI building blocks (`Navbar`, `ProductCard`, `SearchBar`, `CategoryFilter`, `CartItemRow`, `OrderSummary`).
- **State Management (`context/` & `hooks/`):**
  - `CartContext` manages cart items, prevents duplicate product rows, enforces quantity bounds (`1 <= qty <= stock`), and calculates live UI counts and subtotals.
  - Custom hooks (e.g., `useProducts`, `useCart`) encapsulate data fetching and cart access cleanly.
- **API Client (`services/`):** Centralizes HTTP calls to `/api/products` and `/api/orders` using `VITE_API_BASE_URL`.
- **Types & Utilities (`types/`, `utils/`):** Shared TypeScript interfaces (`Product`, `CartItem`, `Order`) and currency/validation helpers.

---

## 3. Backend Architecture
The backend lives inside `server/src/` and follows a **layered MVC / Service pattern**:

1. **Routes (`routes/`):** Maps HTTP methods and URL paths (e.g., `GET /api/products`, `POST /api/orders`) to controller functions.
2. **Middleware (`middleware/`):** Handles cross-cutting concerns such as JSON parsing, CORS, request logging, input validation, 404 handling, and centralized error formatting.
3. **Controllers (`controllers/`):** Parses request parameters/body, calls the appropriate service, and returns structured JSON responses with appropriate HTTP status codes.
4. **Services (`services/`):** Contains core business rules—such as fetching authoritative product prices from MongoDB, checking stock availability, calculating subtotals/shipping/totals, and generating unique `orderNumber` strings.
5. **Models (`models/`):** Defines Mongoose schemas (`Product`, `Order`) with field types, defaults, and validation rules.
6. **Configuration (`config/`):** Loads environment variables and establishes the MongoDB connection.

---

## 4. Database Architecture
FitCart stores data in two primary MongoDB collections:

- **`products`:** Stores the fitness accessory catalog (`name`, `slug`, `description`, `price`, `category`, `imageUrl`, `stock`, `brand`, `specifications`, `isActive`).
- **`orders`:** Stores completed mock orders, embedding customer/shipping details and an array of purchased line items. Each line item references `products._id` (`productId`) while also saving a **snapshot** of `name` and `unitPrice` at the time of purchase so historical orders remain accurate even if a product's price changes later.

```mermaid
erDiagram
    PRODUCTS {
        ObjectId _id PK
        String name
        String slug
        String description
        Number price
        String category
        String imageUrl
        Number stock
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
        String name
        Number unitPrice
        Number quantity
        Number lineTotal
    }

    PRODUCTS ||--o{ ORDER_ITEM : "referenced by productId"
    ORDERS ||--|{ ORDER_ITEM : "embeds 1 or more"
```

---

## 5. REST API Communication
Frontend and backend communicate strictly via **JSON over HTTP** using RESTful conventions:

- Requests use standard HTTP verbs (`GET` to read data, `POST` to create new orders).
- Responses return consistent JSON envelopes with clear HTTP status codes:
  - `200 OK` / `201 Created` for successful reads and creations.
  - `400 Bad Request` / `404 Not Found` / `409 Conflict` for client validation or stock issues.
  - `500 Internal Server Error` for unexpected server failures.

---

## 6. Folder Structure and Responsibilities
```text
FitCart/
├── client/
│   └── src/
│       ├── components/   # Reusable UI components (ProductCard, Navbar, etc.)
│       ├── pages/        # Route-level page components
│       ├── services/     # API communication functions (fetch/axios calls)
│       ├── hooks/        # Custom React hooks
│       ├── context/      # Global state (e.g., CartContext)
│       ├── types/        # TypeScript interfaces and type definitions
│       ├── utils/        # Pure helper functions (formatting, validation)
│       └── tests/        # Vitest + React Testing Library unit/component tests
├── server/
│   └── src/
│       ├── config/       # Environment and database connection setup
│       ├── controllers/  # HTTP request/response handlers
│       ├── models/       # Mongoose schemas and models (Product, Order)
│       ├── routes/       # Express route definitions
│       ├── services/     # Business logic (order pricing, stock updates)
│       ├── middleware/   # Validation, error handling, 404 middleware
│       └── tests/        # Supertest + Vitest API integration tests
└── docs/                 # Planning, architecture, DB, API, and AI usage docs
```

---

## 7. Customer Journey
```mermaid
flowchart TD
    A["Visit FitCart Storefront"] --> B["Browse Product Listing"]
    B --> C{"Search or Filter?"}
    C -->|"Yes"| D["Enter Keyword or Pick Category"]
    D --> B
    C -->|"No"| E["Click Product to View Details"]
    E --> F{"In Stock?"}
    F -->|"No"| G["See Out of Stock Badge"]
    F -->|"Yes"| H["Add to Cart"]
    H --> I["Open Cart & Adjust Quantities or Remove Items"]
    I --> J{"Cart Empty?"}
    J -->|"Yes"| K["Checkout Blocked - Prompt to Add Items"]
    J -->|"No"| L["Proceed to Checkout Form"]
    L --> M{"Form Valid?"}
    M -->|"No"| N["Show Validation Errors"]
    N --> L
    M -->|"Yes"| O["Submit Mock Order to API"]
    O --> P["View Order Confirmation with Unique Order ID"]
```

---

## 8. Data Flow Explanation & Order Creation Sequence
When a shopper places an order, the frontend sends only customer details, payment choice, and `{ productId, quantity }` pairs. The backend **never trusts prices sent by the browser**; instead, it reads current prices and stock directly from MongoDB, validates stock, computes totals, saves the order, and updates stock.

```mermaid
sequenceDiagram
    actor User as Shopper
    participant UI as React Frontend
    participant API as Express Controller & Service
    participant DB as MongoDB Database

    User->>UI: Fill checkout form & click Place Order
    UI->>UI: Validate form fields & non-empty cart
    UI->>API: POST /api/orders (customer, items, paymentMethod)
    API->>API: Validate request payload structure
    API->>DB: Query Products by productIds
    DB-->>API: Return authoritative product docs (price, stock)
    API->>API: Check stock >= quantity for every item
    alt Insufficient stock or invalid product
        API-->>UI: 400 / 404 / 409 Error JSON
        UI-->>User: Display clear error message
    else All items valid & in stock
        API->>API: Compute unitPrice, lineTotal, subtotal, shippingFee, totalAmount
        API->>API: Generate unique orderNumber
        API->>DB: Insert new Order document
        API->>DB: Decrement stock for each purchased Product
        DB-->>API: Saved Order document
        API-->>UI: 201 Created (Order JSON)
        UI->>UI: Clear cart state
        UI-->>User: Render Order Confirmation page
    end
```

---

## 9. Real-World Analogy: How React, Express, and MongoDB Communicate
Think of FitCart like ordering food at a well-organized restaurant:

1. **React (The Waiter & Menu):** You look at the menu (Product Listing), ask the waiter for options without dairy (Category Filter), and write down what you want on your table slip (Shopping Cart). Even if someone scribbled a fake price of `$1` on their napkin, the waiter does not decide the final bill.
2. **Express.js (The Kitchen Manager / Cashier):** The waiter brings your order slip to Express via a standardized order window (**REST API**). Express checks the kitchen inventory to make sure the items are actually in stock, looks up the **official menu prices**, adds up the subtotal and delivery fee, prints a receipt with a unique order number, and hands the receipt back to the waiter.
3. **MongoDB (The Pantry & Accounting Ledger):** MongoDB is where the official product list, current stock counts, and permanent order receipts are stored safely. Whenever Express needs to look up a price or save a confirmed order, it reads from or writes to MongoDB.
