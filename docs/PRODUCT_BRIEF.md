# FitCart — Product Brief

## 1. Project Title
**FitCart** — Online Store for Gym and Fitness Accessories

---

## 2. Project Overview
FitCart is a full-stack e-commerce web application built as an academic project using AI-assisted development ("White Coding") practices. The application enables fitness enthusiasts and everyday shoppers to browse, search, filter, and purchase gym and fitness accessories—including dumbbells, resistance bands, gym gloves, lifting belts, gym bags, and water bottles—through a clean, responsive storefront backed by a REST API and MongoDB database.

---

## 3. Introduction
With the growing popularity of home workouts and personal fitness routines, customers increasingly prefer shopping online for compact gym gear and workout accessories. However, many general-purpose e-commerce websites are cluttered with unrelated categories, making it tedious to locate specific fitness equipment, compare basic specs, and complete a quick purchase.

FitCart focuses exclusively on gym and fitness accessories. For its Minimum Viable Product (MVP), it demonstrates end-to-end full-stack engineering—from a responsive React + TypeScript storefront to a Node.js + Express.js backend and MongoDB persistence—while using mock payment and delivery workflows so development remains focused, testable, and well-structured.

---

## 4. Problem Statement
1. **Cluttered Discovery:** General e-commerce platforms mix fitness accessories with thousands of unrelated items, slowing down product discovery.
2. **Inconsistent Cart & Stock Handling:** Poorly designed shopping carts often allow duplicate product rows, invalid quantities (zero, negative, or exceeding stock), or inaccurate client-only price calculations.
3. **Lack of Trustworthy Order Verification:** Relying solely on browser-calculated prices creates security and accuracy gaps unless the backend validates stock and recalculates totals from authoritative database records.

---

## 5. Proposed Solution
FitCart solves these problems by delivering a focused, responsive e-commerce MVP with:
- A dedicated catalog of gym and fitness accessories organized into clear categories.
- Real-time keyword search and category filtering so users can find gear quickly.
- A stateful shopping cart that merges duplicate items, enforces minimum (`1`) and stock-based maximum quantities, and updates counts and totals immediately.
- A validated checkout form that submits orders to an Express.js REST API, where the server independently fetches product prices from MongoDB, verifies stock, generates a unique order ID, persists the order, and returns an order confirmation using mock payment and delivery statuses.

---

## 6. Project Objectives
1. **Deliver a Functional E-Commerce MVP:** Implement the complete shopping journey from product discovery to order confirmation.
2. **Apply Clean Full-Stack Architecture:** Separate frontend UI/state (`client/`) from backend routing, controllers, business services, and data models (`server/`).
3. **Ensure Data Integrity:** Persist products and orders in MongoDB using Mongoose schemas with server-side validation and authoritative price calculation.
4. **Maintain Code Quality & Testability:** Prepare modular code testable with Vitest, React Testing Library, Supertest, and Postman, enforced by ESLint.
5. **Practice Transparent AI-Assisted Development:** Document requirements, architecture, decisions, and AI assistance systematically in `docs/`.

---

## 7. Target Users
| User Persona | Description | Primary Goal on FitCart |
| :--- | :--- | :--- |
| **Home Workout Beginner** | Individual setting up a basic home workout routine. | Browse affordable resistance bands, dumbbells, and water bottles with clear descriptions. |
| **Regular Gym-Goer** | Fitness enthusiast replacing worn accessories. | Quickly search or filter for gym gloves, lifting belts, or gym bags and check out smoothly. |
| **Evaluator / Instructor** | Academic reviewer testing functionality and code quality. | Verify responsive UI, REST API endpoints, validation rules, database persistence, and documentation. |

---

## 8. Main Customer Journey
1. **Land on Storefront:** User opens FitCart and sees a responsive grid of fitness accessories.
2. **Search & Filter:** User searches by keyword (e.g., `"gloves"`) or selects a category (e.g., `Dumbbells`).
3. **Inspect Product:** User clicks a product card to open the Product Details page and checks price, description, specifications, and stock availability.
4. **Manage Cart:** User clicks **Add to Cart**, views the updated cart badge, opens the cart, adjusts quantities, or removes unwanted items while watching the subtotal and total update.
5. **Checkout:** User proceeds to checkout, fills in customer and shipping details, selects a mock payment method, and submits the form.
6. **Order Confirmation:** The backend validates inputs, checks stock, calculates totals from database prices, saves the order in MongoDB, and returns a unique order ID displayed on the Order Confirmation page.

---

## 9. Functional Requirements
| ID | Requirement | Description |
| :--- | :--- | :--- |
| **FR-01** | **Responsive Product Listing** | Display all active fitness products in a responsive layout across mobile, tablet, and desktop viewports. |
| **FR-02** | **Product Details View** | Provide a dedicated page showing full product details: name, category, brand, price, description, specifications, image, and stock status. |
| **FR-03** | **Product Search** | Allow users to search products by keyword (matching product name or description). |
| **FR-04** | **Category Filtering** | Allow users to filter products by category (`Dumbbells`, `Resistance Bands`, `Gym Gloves`, `Lifting Belts`, `Gym Bags`, `Water Bottles`, or `All`). |
| **FR-05** | **Add to Cart** | Allow adding in-stock products to the cart; adding an already-present product increments its quantity instead of creating a duplicate row. |
| **FR-06** | **Update Cart Quantities** | Allow incrementing/decrementing item quantities while enforcing `1 <= quantity <= stock`. |
| **FR-07** | **Remove from Cart** | Allow removing any item completely from the cart. |
| **FR-08** | **Subtotal & Total Calculation** | Dynamically compute item count, subtotal, mock shipping fee (`$0.00` for orders `$75.00+`, otherwise `$5.99`), and grand total. |
| **FR-09** | **Checkout Form & Validation** | Collect customer name, email, phone, shipping address, and mock payment method; validate required fields and block checkout on an empty cart. |
| **FR-10** | **Mock Order Creation** | Submit checkout payload to `POST /api/orders`; recalculate prices and totals on the server, verify and update stock, and generate a unique order number. |
| **FR-11** | **Order Confirmation** | Display an order confirmation page with the unique order number, item breakdown, customer shipping info, and mock payment/delivery status. |
| **FR-12** | **Database Persistence** | Store and retrieve products and orders in MongoDB via Mongoose models. |

---

## 10. Non-Functional Requirements
| Category | Requirement |
| :--- | :--- |
| **Usability & Responsiveness** | Interface adapts cleanly to mobile (`>= 320px`), tablet, and desktop screens with clear feedback for loading, empty, and error states. |
| **Reliability & Integrity** | Server validates all incoming payloads and recalculates prices/totals from MongoDB product records so client tampering cannot alter order totals. |
| **Performance** | Product catalog API responses and UI interactions feel snappy under typical local/academic workloads (`< 500ms` typical local API response). |
| **Maintainability** | Clear separation of concerns across `client/` and `server/`, TypeScript types on the frontend, modular Express layers on the backend, and ESLint formatting/linting rules. |
| **Testability** | Business logic, components, and API endpoints structured to support automated unit/integration testing (Vitest, React Testing Library, Supertest) and manual API verification (Postman). |
| **Security Basics** | No hardcoded secrets or credentials in source control; `.env` excluded via `.gitignore`; input sanitization and structured error responses without leaking stack traces in production. |

---

## 11. MVP Features
The minimum required features included in the FitCart MVP are:
- Responsive product listing page
- Product details page
- Product search
- Category filtering
- Add to cart
- Remove from cart
- Update cart quantities
- Subtotal and total calculation
- Checkout form with validation
- Mock order creation
- Order confirmation
- Database persistence for products and orders

---

## 12. Project Scope
**In Scope:**
- Public storefront for browsing, searching, and filtering gym and fitness accessories.
- Client-side shopping cart management with stock-aware quantity controls.
- Validated checkout workflow using **mock payment** (`Mock Card` or `Cash on Delivery`) and **mock delivery** statuses.
- RESTful backend API built with Express.js and MongoDB/Mongoose for reading products and creating/reading orders.
- Automated tests (Vitest, React Testing Library, Supertest) and Postman API collection verification in later phases.

---

## 13. Out-of-Scope Features
To keep the MVP focused and achievable within the academic timeline, the following features are explicitly **excluded**:
- Real payment gateway integration (e.g., Stripe, Razorpay, PayPal).
- User authentication, registration, login, or JWT sessions (guest checkout only).
- Admin dashboard or CMS for creating/editing/deleting products through a UI.
- Real-time third-party shipping carrier tracking or tax calculation APIs.
- Product reviews, wishlists, discount coupons, or multi-currency support.
- Email/SMS notifications on order placement.

---

## 14. Technology Stack and Justification
| Layer | Technology | Justification |
| :--- | :--- | :--- |
| **Frontend** | React + TypeScript + Vite | React enables reusable UI components; TypeScript catches data-shape bugs early (especially for products, cart items, and orders); Vite provides fast local builds and hot module replacement. |
| **Backend** | Node.js + Express.js | Lightweight, JavaScript-based runtime matching the frontend language, ideal for building clean REST APIs with middleware-based validation and error handling. |
| **Database** | MongoDB + Mongoose | Document-oriented NoSQL database fits product catalogs (with flexible specifications) and nested order documents naturally; Mongoose adds schema validation and clean query APIs. |
| **API Testing** | Postman | Allows interactive testing and documentation of all REST endpoints (`GET`, `POST`) with sample payloads and status assertions. |
| **Automated Testing** | Vitest, React Testing Library, Supertest | Vitest unifies fast test execution across JS/TS; React Testing Library tests UI behavior from a user's perspective; Supertest verifies Express routes and HTTP responses. |
| **Code Quality & VCS** | ESLint, Git + GitHub | ESLint enforces consistent code style and catches common errors; Git tracks incremental phases and supports collaborative/mentored workflows. |
