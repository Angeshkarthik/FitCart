# FitCart

**FitCart** is an e-commerce web application for browsing and purchasing gym and fitness accessories—including dumbbells, kettlebells, resistance bands, lifting belts, gym gloves, recovery tools, yoga gear, gym bags, and hydration bottles. Built as an academic assignment demonstrating AI-Assisted E-Commerce Website Development ("White Coding").

---

## Project Objectives
- Build an end-to-end, responsive e-commerce MVP with a clean separation between frontend, backend, and database layers.
- Implement reliable cart management (no duplicate rows, stock-aware quantities, dynamic totals) and validated mock checkout.
- Enforce server-side price calculation, stock validation, and MongoDB persistence via a REST API.
- Practice structured documentation, automated testing, and transparent AI usage logging.

---

## Implemented & Planned Features
- **Phase 2 (Frontend Complete with Mock Data):**
  - Athletic, Gymshark-inspired responsive storefront UI (`Home`, `Products`, `ProductDetails`, `Cart`, `Checkout`, `OrderConfirmation`, `NotFound`)
  - 20-product catalog across 5 fitness categories priced in Indian Rupees (`₹`)
  - Combined case-insensitive product search, category filtering, and price sorting
  - Context API + `localStorage` shopping cart preventing duplicate rows and enforcing `1 <= quantity <= stock`
  - Validated guest demo checkout (`Mock Card` / `Cash on Delivery`) and 18 passing Vitest + RTL tests
- **Phase 3 (Backend & Database Complete):**
  - Node.js + Express.js + TypeScript REST API (`GET /api/health`, `GET /api/products`, `GET /api/products/:id`, `POST /api/orders`, `GET /api/orders/:id`)
  - MongoDB + Mongoose `Product` and `Order` schemas with idempotent seeding of all 20 products (`npm run seed`)
  - Server-side integer paise price & delivery calculations (`₹1,999+` free, `₹99` below), Zod validation, NoSQL operator protection, atomic stock updates with rollback, and PII-safe order responses
  - 19 passing Vitest + Supertest tests against isolated `fitcart_test` DB + importable Postman collection (`docs/FitCart-API.postman_collection.json`)
- **Phase 4 (Pending):**
  - Full-stack integration connecting React frontend to the Express + MongoDB backend.

*(Real payment gateways, user authentication, and admin dashboards are intentionally excluded from the MVP.)*

---

## Technology Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide React, Vitest, React Testing Library
- **Backend:** Node.js, Express.js, TypeScript, Mongoose, Zod, dotenv, cors, tsx
- **Database:** MongoDB (`v8.2.6` local server)
- **Testing & Quality:** Vitest, Supertest, ESLint, Postman
- **Version Control:** Git + GitHub

---

## Folder Structure
```text
FitCart/
├── client/
│   └── src/
│       ├── assets/images/   # Local product photos, SVG illustrations, hero & promo banners
│       ├── components/      # Navbar, Footer, ProductCard, CategoryCard, QuantitySelector, OrderSummary
│       ├── context/         # CartContext & cartContextInstance
│       ├── data/            # 20-product mock catalog (Phase 2)
│       ├── hooks/           # useCart custom hook
│       ├── pages/           # Storefront pages
│       ├── services/        # mockOrderService.ts
│       ├── tests/           # Vitest & React Testing Library specs
│       ├── types/           # TypeScript interfaces
│       └── utils/           # cartUtils.ts, formatCurrency.ts, validation.ts
├── server/
│   ├── src/
│   │   ├── config/          # env.ts, db.ts
│   │   ├── controllers/     # healthController, productController, orderController
│   │   ├── data/            # seedCatalog.ts (20 products)
│   │   ├── middleware/      # validateRequest, notFound, errorHandler
│   │   ├── models/          # Product.ts, Order.ts
│   │   ├── routes/          # healthRoutes, productRoutes, orderRoutes
│   │   ├── scripts/         # seedProducts.ts
│   │   ├── services/        # productService, orderService
│   │   ├── tests/           # Vitest & Supertest specs
│   │   ├── utils/           # calculateTotals.ts, generateOrderNumber.ts, AppError.ts
│   │   ├── validators/      # productValidator.ts, orderValidator.ts
│   │   ├── app.ts
│   │   └── server.ts
│   └── .env.example
├── docs/
│   ├── ACCEPTANCE_CRITERIA.md
│   ├── AI_USAGE_LOG.md
│   ├── API_DESIGN.md
│   ├── API_TEST_REPORT.md
│   ├── ARCHITECTURE.md
│   ├── BACKEND_IMPLEMENTATION.md
│   ├── DATABASE_DESIGN.md
│   ├── FRONTEND_IMPLEMENTATION.md
│   ├── FitCart-API.postman_collection.json
│   ├── PRODUCT_BRIEF.md
│   └── USER_STORIES.md
├── .env.example
├── .gitignore
└── README.md
```

---

## Running Locally

### 1. Backend (`server/`)
Ensure the local MongoDB service is running (`mongodb://127.0.0.1:27017`). Create `server/.env` from `server/.env.example` if not already present:
```powershell
cd server
npm install
npm run seed
npm run dev
```
Other backend scripts inside `server/`:
- `npm test` — run Vitest + Supertest tests against `fitcart_test`
- `npm run lint` — run ESLint
- `npm run build` — compile TypeScript into `server/dist/`
- `npm start` — run compiled `dist/server.js`

### 2. Frontend (`client/`)
```powershell
cd client
npm install
npm run dev
```
Other frontend scripts inside `client/`:
- `npm test` — run Vitest + React Testing Library tests
- `npm run lint` — run ESLint
- `npm run build` — build production bundle into `client/dist/`

### 3. Testing with Postman
1. Start the backend server (`cd server` -> `npm run dev`).
2. Open Postman and click **Import** -> select `docs/FitCart-API.postman_collection.json`.
3. Verify the collection variable `baseUrl` is `http://localhost:5000`.
4. Run **1. Health Check**, then **2. Get All Products** (this automatically populates `productId`), then **6. Get Product by ID**, **7. Create Valid Mock Order** (automatically populates `orderId`), and **8. Retrieve Order Confirmation**.

---

## Prerequisites
- **Node.js** (v18+ recommended; verified `v24.14.0` on host)
- **npm** (verified `11.9.0` on host)
- **Git** (verified `2.52.0.windows.1` on host)
- **MongoDB** (verified MongoDB Server `v8.2.6` running as a Windows service)

---

## Current Development Status
- **Step 1 — Environment and Project Setup:** Completed
- **Phase 1 — Requirements and Planning:** Completed
- **Phase 2 — UI and Frontend Foundation:** Completed on `feature/phase-2-frontend-ui`
- **Phase 3 — Backend and Database Development:** Completed on `feature/phase-3-backend` (awaiting review before Phase 4 full-stack integration)
