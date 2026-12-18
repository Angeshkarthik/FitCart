# FitCart

**FitCart** is an e-commerce web application for browsing and purchasing gym and fitness accessories—including dumbbells, resistance bands, gym gloves, lifting belts, gym bags, and water bottles. Built as an academic assignment demonstrating AI-Assisted E-Commerce Website Development ("White Coding").

---

## Project Objectives
- Build an end-to-end, responsive e-commerce MVP with a clean separation between frontend, backend, and database layers.
- Implement reliable cart management (no duplicate rows, stock-aware quantities, dynamic totals) and validated mock checkout.
- Enforce server-side price calculation and stock verification before persisting orders in MongoDB.
- Practice structured documentation, automated testing, and transparent AI usage logging.

---

## Planned Features (MVP)
- Responsive product listing page
- Dedicated product details page
- Keyword product search
- Category filtering (`Dumbbells`, `Resistance Bands`, `Gym Gloves`, `Lifting Belts`, `Gym Bags`, `Water Bottles`)
- Add to cart (increments existing item quantity instead of duplicating rows)
- Update cart quantities (`1 <= quantity <= stock`) and remove items
- Dynamic cart badge count, subtotal, mock shipping fee, and grand total calculation
- Validated checkout form (blocks empty carts and invalid details)
- Mock order creation (`Mock Card` / `Cash on Delivery`) with server-calculated pricing
- Order confirmation page with unique order ID (`orderNumber`)
- MongoDB persistence for `products` and `orders`

*(Real payment gateways, user authentication, and admin dashboards are intentionally excluded from the MVP.)*

---

## Technology Stack
- **Frontend:** React + TypeScript + Vite
- **Backend:** Node.js + Express.js
- **Database:** MongoDB + Mongoose
- **API Testing:** Postman
- **Testing:** Vitest, React Testing Library, Supertest
- **Code Quality:** ESLint
- **Version Control:** Git + GitHub

---

## Folder Structure
```text
FitCart/
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── hooks/
│       ├── context/
│       ├── types/
│       ├── utils/
│       └── tests/
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── middleware/
│       └── tests/
├── docs/
│   ├── ACCEPTANCE_CRITERIA.md
│   ├── AI_USAGE_LOG.md
│   ├── API_DESIGN.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── PRODUCT_BRIEF.md
│   └── USER_STORIES.md
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites
- **Node.js** (v18+ recommended; verified `v24.14.0` on host)
- **npm** (verified `11.9.0` on host)
- **Git** (verified `2.52.0.windows.1` on host)
- **MongoDB** (verified MongoDB Server `v8.2.6` running as a Windows service; ensure `mongod` / `mongosh` are on PATH if using CLI tools)

---

## Current Development Status
- **Step 1 — Environment and Project Setup:** Completed (Git initialized, `.gitignore`, `.env.example`, and folder skeleton created).
- **Phase 1 — Requirements and Planning:** Completed (Product brief, user stories, acceptance criteria, system architecture, database design, API design, README, and AI usage log created).
- **Phase 2+ (Implementation & Testing):** Pending — awaiting review and instruction to proceed.
