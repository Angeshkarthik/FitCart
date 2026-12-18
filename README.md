# FitCart

**FitCart** is a full-stack e-commerce web application for browsing and purchasing gym and fitness accessories—including dumbbells, kettlebells, resistance bands, lifting belts, gym gloves, recovery tools, yoga gear, gym bags, and hydration bottles. Built as an academic assignment demonstrating AI-Assisted E-Commerce Website Development ("White Coding").

---

## Project Objectives
- Build an end-to-end, responsive e-commerce MVP with a clean separation between React frontend, Express REST API, and MongoDB database.
- Implement reliable cart management (no duplicate rows, stock-aware quantities, dynamic totals, safe `localStorage` migration) and validated guest checkout.
- Enforce server-side price calculation, atomic stock verification, and MongoDB persistence.
- Practice structured documentation, automated testing, and transparent AI usage logging.

---

## Implemented Features (Phases 1–4)
- **Phase 1 (Planning & Architecture):** Product brief, user stories, acceptance criteria, system architecture with Mermaid diagrams, database design, and REST API design.
- **Phase 2 (Frontend UI & UX):** Gymshark-inspired responsive storefront (`Home`, `Products`, `ProductDetails`, `Cart`, `Checkout`, `OrderConfirmation`, `NotFound`), 20 products across 5 categories priced in Indian Rupees (`₹`), local studio assets, and Indian phone/PIN validation.
- **Phase 3 (Backend & Database):** Node.js + Express + TypeScript REST API, MongoDB + Mongoose `Product` & `Order` schemas, idempotent 20-product seeder (`npm run seed`), integer paise pricing (`₹1,999+` free delivery, `₹99` below), Zod validation, atomic stock updates with rollback, and Postman collection.
- **Phase 4 (Full-Stack Integration):**
  - Centralized `fetch` API service layer (`client/src/services/api.ts`, `productService.ts`, `orderService.ts`) configured via `VITE_API_BASE_URL`
  - Live MongoDB catalog powering Home, Products (debounced search + category + sort + `AbortController`), and Product Details
  - Backend image-key-to-local-asset mapper (`client/src/utils/productImages.ts`)
  - `CartContext` synchronization with live stock/price reconciliation and Phase 2 SKU migration
  - Real `POST /api/orders` checkout and persisted `GET /api/orders/:id` order confirmation
  - `38` total automated tests passing (`19` frontend + `19` backend)

*(Real payment gateways, user authentication, and admin dashboards are intentionally excluded from the MVP.)*

---

## Technology Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide React
- **Backend:** Node.js, Express.js, TypeScript, Mongoose, Zod, dotenv, cors, tsx
- **Database:** MongoDB (`v8.2.6` local server)
- **Testing & Quality:** Vitest, React Testing Library, Supertest, ESLint, Postman
- **Version Control:** Git + GitHub

---

## Running the Complete Application Locally

### 1. Start MongoDB & Backend (`server/`)
Ensure the local Windows `MongoDB` service is running (`mongodb://127.0.0.1:27017`). Create `server/.env` from `server/.env.example` if not present (`PORT=5000`, `NODE_ENV=development`, `MONGODB_URI=mongodb://127.0.0.1:27017/fitcart`, `CLIENT_URL=http://localhost:5173`):
```powershell
cd server
npm install
npm run seed
npm run dev
```

### 2. Start Frontend (`client/`)
Create `client/.env.local` from `client/.env.example` (`VITE_API_BASE_URL=http://localhost:5000/api`):
```powershell
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser while the backend runs on `http://localhost:5000`.

### 3. Automated Checks (Both Directories)
Inside `client/` and `server/`:
```powershell
npm run lint
npm test
npm run build
```

### 4. Testing with Postman
Import `docs/FitCart-API.postman_collection.json` in Postman, verify `baseUrl` is `http://localhost:5000`, and run requests sequentially from **1. Health Check**.

---

## Current Development Status
- **Phase 1 — Requirements and Planning:** Completed
- **Phase 2 — UI and Frontend Foundation:** Completed
- **Phase 3 — Backend and Database Development:** Completed
- **Phase 4 — Frontend and Backend Integration:** Completed on `feature/phase-4-integration` (awaiting review before Phase 5)
