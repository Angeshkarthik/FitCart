# FitCart — API Design

Base URL (local development): `http://localhost:5000` (configured on the frontend via `VITE_API_BASE_URL=http://localhost:5000/api` in `client/.env.local`)  
All endpoints exchange `application/json` payloads. Currency values are in **Indian Rupees (`₹`)**, calculated server-side in integer paise.

---

## Standard Error Response Format
All `4xx` and `5xx` responses follow a consistent JSON structure without exposing stack traces, credentials, or internal paths:

```json
{
  "success": false,
  "message": "Human-readable summary of the error",
  "errors": [
    {
      "field": "customer.email",
      "message": "Enter a valid email address"
    }
  ]
}
```

---

## 1. Health Check — `GET /api/health`

- **Purpose:** Verify that the Express backend is running and report the live MongoDB connection status.
- **HTTP Method:** `GET`
- **Request Parameters:** None
- **Success Status Code:** `200 OK`
- **Error Status Code:** `503 Service Unavailable` (when MongoDB is not connected)

### Example Response (`200 OK`)
```json
{
  "success": true,
  "message": "FitCart API is running",
  "database": "connected"
}
```

---

## 2. List Products — `GET /api/products`

- **Purpose:** Retrieve active gym and fitness products with optional case-insensitive search, category filtering, price sorting, and pagination.
- **HTTP Method:** `GET`
- **Request Parameters (Query String):**
  - `search` *(optional, string, max 100)* — Case-insensitive regex-escaped keyword matched against `name` and `description`.
  - `category` *(optional, string)* — `All`, `Strength Training`, `Gym Accessories`, `Recovery and Mobility`, `Yoga and Fitness`, or `Bags and Hydration`.
  - `sort` *(optional, string)* — `featured` (default), `price_asc`, `price_desc`, or `newest`.
  - `page` *(optional, integer, default `1`)* — `>= 1`.
  - `limit` *(optional, integer, default `20`)* — `1–50`.
- **Validation Requirements:** Unknown query keys, unknown categories, or `$` operator keys return `400 Bad Request`.

### Example Request
```http
GET /api/products?category=Strength%20Training&search=dumbbell&sort=price_asc HTTP/1.1
Host: localhost:5000
```

### Success Status Codes & Example Response (`200 OK`)
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "6762a1b4f1c2d3e4a5b60001",
      "sku": "fc-str-001",
      "name": "FitCart Pro Adjustable Dumbbells (20 kg Pair)",
      "slug": "fitcart-pro-adjustable-dumbbells",
      "description": "Space-saving cast-iron adjustable dumbbell set with knurled chrome handles and quick-lock spin collars.",
      "price": 4499,
      "category": "Strength Training",
      "image": "adjustable-dumbbells.jpg",
      "stock": 6,
      "featured": true,
      "brand": "FitCart Pro",
      "isActive": true
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 20,
    "totalPages": 1
  }
}
```

### Error Status Codes
- **`400 Bad Request`:** Invalid query parameters.
- **`500 Internal Server Error`:** Unexpected server failure.

---

## 3. Get Single Product — `GET /api/products/:id`

- **Purpose:** Retrieve full details for a single active product by its MongoDB `_id`.
- **HTTP Method:** `GET`
- **Request Parameters (Path):** `id` *(required, 24-character MongoDB ObjectId)*.
- **Validation Requirements:** `id` must pass `mongoose.Types.ObjectId.isValid(id)`.
- **Success Status Code:** `200 OK`
- **Error Status Codes:** `400 Bad Request` (malformed ID), `404 Not Found` (product missing/inactive).

---

## 4. Create Mock Order — `POST /api/orders`

- **Purpose:** Validate customer details and cart items, merge duplicate `productId` entries, verify product availability, **recalculate all prices and delivery charges on the server in paise**, atomically decrement stock (with rollback on failure), generate an unpredictable `orderNumber`, persist the order in MongoDB, and return a safe confirmation.
- **HTTP Method:** `POST`
- **Request Body:**
  - `customer`: `{ fullName, email, phone, address (or street), city, state, pinCode }`
  - `items`: Non-empty array of `{ productId, quantity }` (`1 <= quantity <= 100`)
  - `paymentMethod`: `"Mock Card"`, `"Cash on Delivery"`, or `"mock"`
- **Server Rules:**
  - Client-supplied prices, subtotals, shipping fees, or totals are stripped and ignored.
  - Delivery charge: `₹99` when `subtotal < ₹1,999`; `₹0` when `subtotal >= ₹1,999`.

### Example Request
```http
POST /api/orders HTTP/1.1
Host: localhost:5000
Content-Type: application/json

{
  "customer": {
    "fullName": "Demo Customer",
    "email": "demo@example.com",
    "phone": "9876543210",
    "address": "123 Example Street",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "pinCode": "600001"
  },
  "items": [
    {
      "productId": "6762a1b4f1c2d3e4a5b60003",
      "quantity": 2
    }
  ],
  "paymentMethod": "mock"
}
```

### Example Response (`201 Created`)
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "_id": "6762b2c8f1c2d3e4a5b69901",
    "orderNumber": "FC-20261218-9F4A1C2E",
    "customer": {
      "fullName": "Demo Customer",
      "city": "Chennai",
      "state": "Tamil Nadu"
    },
    "items": [
      {
        "productId": "6762a1b4f1c2d3e4a5b60003",
        "productName": "Heavy Fabric Resistance Bands (Set of 3)",
        "unitPrice": 899,
        "quantity": 2,
        "lineTotal": 1798
      }
    ],
    "subtotal": 1798,
    "shippingFee": 99,
    "totalAmount": 1897,
    "paymentMethod": "mock",
    "paymentStatus": "Mock Paid",
    "orderStatus": "Confirmed",
    "createdAt": "2026-12-18T11:30:00.000Z"
  }
}
```

### Error Status Codes
- **`400 Bad Request`:** Empty cart, invalid customer/email/phone/PIN, invalid `productId`, zero/negative/fractional quantity, or unsafe keys.
- **`404 Not Found`:** Requested `productId` does not exist.
- **`409 Conflict`:** Insufficient product stock.
- **`500 Internal Server Error`:** Unexpected write failure.

---

## 5. Get Order Confirmation — `GET /api/orders/:id`

- **Purpose:** Retrieve a saved order confirmation by its MongoDB `_id` using a safe projection that returns product snapshots, `orderNumber`, totals, and statuses while avoiding exposure of private customer PII (`email`, `phone`, `address`, `pinCode`).
- **HTTP Method:** `GET`
- **Request Parameters (Path):** `id` *(required, 24-character MongoDB ObjectId)*.
- **Success Status Code:** `200 OK`
- **Error Status Codes:** `400 Bad Request` (malformed ID), `404 Not Found` (order not found).
