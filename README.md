# FitCart

**FitCart** is an e-commerce web application for browsing and purchasing gym and fitness accessories—including dumbbells, kettlebells, resistance bands, lifting belts, gym gloves, recovery tools, yoga gear, gym bags, and hydration bottles. Built as an academic assignment demonstrating AI-Assisted E-Commerce Website Development ("White Coding").

---

## Project Objectives
- Build an end-to-end, responsive e-commerce MVP with a clean separation between frontend, backend, and database layers.
- Implement reliable cart management (no duplicate rows, stock-aware quantities, dynamic totals) and validated mock checkout.
- Enforce server-side price calculation and stock verification when the backend is added in later phases.
- Practice structured documentation, automated testing, and transparent AI usage logging.

---

## Implemented & Planned Features
- **Phase 2 (Frontend Complete with Mock Data):**
  - Athletic, Gymshark-inspired responsive storefront UI (`Home`, `Products`, `ProductDetails`, `Cart`, `Checkout`, `OrderConfirmation`, `NotFound`)
  - 20-product catalog across 5 fitness categories (`Strength Training`, `Gym Accessories`, `Recovery and Mobility`, `Yoga and Fitness`, `Bags and Hydration`) priced in Indian Rupees (`₹`)
  - Combined case-insensitive product search, category filtering, and price sorting (`Low to High`, `High to Low`)
  - Context API + `localStorage` shopping cart preventing duplicate rows and enforcing `1 <= quantity <= stock`
  - Dynamic delivery pricing (`FREE` on orders `₹1,999+`, flat `₹99` below `₹1,999`)
  - Validated guest demo checkout (Indian 10-digit phone & 6-digit PIN code validation) and simulated order confirmation (`FC-DEMO-...`)
  - Unit & component test suite with Vitest and React Testing Library (`18/18` passing)
- **Phase 3+ (Pending):**
  - Backend Node.js + Express.js API, MongoDB + Mongoose persistence, Postman collection, and full-stack integration.

*(Real payment gateways, user authentication, and admin dashboards are intentionally excluded from the MVP.)*

---

## Technology Stack
- **Frontend (Implemented in Phase 2):** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide React
- **Frontend Testing & Quality:** Vitest, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, ESLint
- **Backend & DB (Planned for Phase 3+):** Node.js, Express.js, MongoDB, Mongoose, Supertest, Postman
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
│       ├── data/            # 20-product mock catalog
│       ├── hooks/           # useCart custom hook
│       ├── pages/           # Home, Products, ProductDetails, Cart, Checkout, OrderConfirmation, NotFound
│       ├── services/        # mockOrderService.ts
│       ├── tests/           # Vitest & React Testing Library specs
│       ├── types/           # Product, Cart, Checkout, and MockOrder interfaces
│       └── utils/           # cartUtils.ts, formatCurrency.ts, validation.ts
├── server/
│   └── src/                 # Placeholder structure for Phase 3 backend
├── docs/
│   ├── ACCEPTANCE_CRITERIA.md
│   ├── AI_USAGE_LOG.md
│   ├── API_DESIGN.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── FRONTEND_IMPLEMENTATION.md
│   ├── PRODUCT_BRIEF.md
│   └── USER_STORIES.md
├── .env.example
├── .gitignore
└── README.md
```

---

## Running the Frontend Locally
```powershell
cd client
npm install
npm run dev
```
Open the URL printed by Vite (typically `http://localhost:5173`).

Useful commands inside `client/`:
- `npm test` — run Vitest unit and component tests
- `npm run lint` — run ESLint
- `npx tsc -b` — run TypeScript type checking
- `npm run build` — build production bundle into `client/dist/`

---

## Prerequisites
- **Node.js** (v18+ recommended; verified `v24.14.0` on host)
- **npm** (verified `11.9.0` on host)
- **Git** (verified `2.52.0.windows.1` on host)
- **MongoDB** (verified MongoDB Server `v8.2.6` running as a Windows service; required in Phase 3+)

---

## Current Development Status
- **Step 1 — Environment and Project Setup:** Completed
- **Phase 1 — Requirements and Planning:** Completed
- **Phase 2 — UI and Frontend Foundation:** Completed on branch `feature/phase-2-frontend-ui` (mock data + demo checkout; awaiting review before Phase 3)
