# FitCart — API Design

Base URL (local development): `http://localhost:5000`  
All endpoints exchange `application/json` payloads.

---

## Standard Error Response Format
All `4xx` and `5xx` responses follow a consistent JSON structure:

```json
{
  "success": false,
  "message": "Human-readable summary of the error",
  "errors": [
    {
      "field": "email",
      "message": "Please enter a valid email address"
    }
  ]
}
```
*(The `errors` array is included for field-level validation failures and omitted when not applicable.)*

---

## 1. Health Check — `GET /api/health`

- **Purpose:** Verify that the Express backend is running and check the MongoDB connection state.
- **HTTP Method:** `GET`
- **Request Parameters:** None
- **Validation Requirements:** None

### Example Request
```http
GET /api/health HTTP/1.1
Host: localhost:5000
```

### Success Status Codes & Example Response
- **`200 OK`**
```json
{
  "success": true,
  "status": "ok",
  "service": "FitCart API",
  "database": "connected",
  "timestamp": "2026-12-18T12:00:00.000Z"
}
```

### Error Status Codes
- **`500 Internal Server Error`:** Unexpected server failure.

---

## 2. List Products — `GET /api/products`

- **Purpose:** Retrieve active gym and fitness products with optional keyword search, category filtering, sorting, and pagination.
- **HTTP Method:** `GET`
- **Request Parameters (Query String):**
  - `search` *(optional, string)* — Case-insensitive keyword matched against `name` and `description`.
  - `category` *(optional, string)* — Exact category name (`Dumbbells`, `Resistance Bands`, `Gym Gloves`, `Lifting Belts`, `Gym Bags`, `Water Bottles`). Omitting or passing `All` returns all categories.
  - `sort` *(optional, string)* — `price_asc`, `price_desc`, or `newest` (default).
  - `page` *(optional, integer, default `1`)* — Page number (`>= 1`).
  - `limit` *(optional, integer, default `12`)* — Items per page (`1–50`).
- **Validation Requirements:**
  - If `category` is supplied (and not `All`), it must be a recognized category string; otherwise return `400 Bad Request`.
  - `page` and `limit`, if provided, must be positive integers.

### Example Request
```http
GET /api/products?category=Dumbbells&search=hex HTTP/1.1
Host: localhost:5000
```

### Success Status Codes & Example Response
- **`200 OK`**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6762a1b4f1c2d3e4a5b60001",
      "name": "FitCart Hex Rubber Dumbbell Pair (10 kg)",
      "slug": "fitcart-hex-rubber-dumbbell-pair-10kg",
      "description": "Durable cast-iron hex dumbbells coated in protective rubber with ergonomic knurled steel handles.",
      "price": 59.99,
      "category": "Dumbbells",
      "imageUrl": "/images/products/hex-dumbbell-10kg.jpg",
      "stock": 18,
      "brand": "FitCart Pro",
      "isActive": true
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 12,
    "totalPages": 1
  }
}
```

### Error Status Codes
- **`400 Bad Request`:** Invalid query parameters (e.g., unknown category or negative `page`).
- **`500 Internal Server Error`:** Database query failure.

---

## 3. Get Single Product — `GET /api/products/:id`

- **Purpose:** Retrieve full details for a single product by its MongoDB `_id`.
- **HTTP Method:** `GET`
- **Request Parameters (Path):**
  - `id` *(required, string)* — Valid 24-character MongoDB ObjectId.
- **Validation Requirements:**
  - `id` must be a valid MongoDB ObjectId format (`mongoose.Types.ObjectId.isValid(id)`).

### Example Request
```http
GET /api/products/6762a1b4f1c2d3e4a5b60001 HTTP/1.1
Host: localhost:5000
```

### Success Status Codes & Example Response
- **`200 OK`**
```json
{
  "success": true,
  "data": {
    "_id": "6762a1b4f1c2d3e4a5b60001",
    "name": "FitCart Hex Rubber Dumbbell Pair (10 kg)",
    "slug": "fitcart-hex-rubber-dumbbell-pair-10kg",
    "description": "Durable cast-iron hex dumbbells coated in protective rubber with ergonomic knurled steel handles.",
    "price": 59.99,
    "category": "Dumbbells",
    "imageUrl": "/images/products/hex-dumbbell-10kg.jpg",
    "stock": 18,
    "brand": "FitCart Pro",
    "specifications": {
      "weight": "2 x 10 kg",
      "material": "Cast Iron & Rubber",
      "grip": "Chrome Knurled Steel"
    },
    "isActive": true,
    "createdAt": "2026-12-18T10:00:00.000Z",
    "updatedAt": "2026-12-18T10:00:00.000Z"
  }
}
```

### Error Status Codes
- **`400 Bad Request`:** Malformed product `id`.
- **`404 Not Found`:** No active product exists with the given `id`.
- **`500 Internal Server Error`:** Unexpected server error.

---

## 4. Create Mock Order — `POST /api/orders`

- **Purpose:** Validate customer details and cart items, verify product availability, **recalculate all prices and totals on the server**, decrement stock, generate a unique `orderNumber`, and persist the order in MongoDB.
- **HTTP Method:** `POST`
- **Request Parameters (JSON Body):**
  - `customer` *(required, object)*: `fullName`, `email`, `phone`, `shippingAddress` (`street`, `city`, `state`, `postalCode`, `country`).
  - `items` *(required, non-empty array)*: Each item requires `{ productId, quantity }`.
  - `paymentMethod` *(required, string)*: `"Mock Card"` or `"Cash on Delivery"`.
- **Validation Requirements:**
  - `items` must contain at least 1 item; duplicate `productId` entries in the payload are either merged or rejected cleanly.
  - Every `productId` must be a valid ObjectId corresponding to an active product in MongoDB.
  - Every `quantity` must be an integer `>= 1` and `<= product.stock`.
  - All `customer` fields and `shippingAddress` fields must be present and valid (email format, non-empty strings).
  - `paymentMethod` must match the allowed mock payment enum.
  - **Server-side pricing rule:** Any `price`, `subtotal`, or `total` sent by the client is **ignored**; the server computes `unitPrice`, `lineTotal`, `subtotal`, `shippingFee`, and `totalAmount` strictly from MongoDB product records.

### Example Request
```http
POST /api/orders HTTP/1.1
Host: localhost:5000
Content-Type: application/json

{
  "customer": {
    "fullName": "Aarav Sharma",
    "email": "aarav.sharma@example.com",
    "phone": "+1 555-234-5678",
    "shippingAddress": {
      "street": "42 Maplewood Avenue",
      "city": "Austin",
      "state": "TX",
      "postalCode": "78701",
      "country": "USA"
    }
  },
  "items": [
    {
      "productId": "6762a1b4f1c2d3e4a5b60001",
      "quantity": 1
    }
  ],
  "paymentMethod": "Mock Card"
}
```

### Success Status Codes & Example Response
- **`201 Created`**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "_id": "6762b2c8f1c2d3e4a5b69901",
    "orderNumber": "FC-20261218-4821",
    "customer": {
      "fullName": "Aarav Sharma",
      "email": "aarav.sharma@example.com",
      "phone": "+1 555-234-5678",
      "shippingAddress": {
        "street": "42 Maplewood Avenue",
        "city": "Austin",
        "state": "TX",
        "postalCode": "78701",
        "country": "USA"
      }
    },
    "items": [
      {
        "productId": "6762a1b4f1c2d3e4a5b60001",
        "name": "FitCart Hex Rubber Dumbbell Pair (10 kg)",
        "unitPrice": 59.99,
        "quantity": 1,
        "lineTotal": 59.99
      }
    ],
    "subtotal": 59.99,
    "shippingFee": 5.99,
    "totalAmount": 65.98,
    "paymentMethod": "Mock Card",
    "paymentStatus": "Mock Paid",
    "orderStatus": "Confirmed",
    "createdAt": "2026-12-18T11:30:00.000Z"
  }
}
```

### Error Status Codes
- **`400 Bad Request`:** Empty cart, missing/invalid customer fields, invalid `productId`, or `quantity < 1`.
- **`404 Not Found`:** One or more `productId` values do not exist in MongoDB.
- **`409 Conflict`:** Requested `quantity` exceeds available product `stock`.
- **`500 Internal Server Error`:** Database write or server error.

---

## 5. Get Order by ID — `GET /api/orders/:id`

- **Purpose:** Retrieve a persisted order confirmation by its MongoDB `_id` so the confirmation page remains accessible on reload.
- **HTTP Method:** `GET`
- **Request Parameters (Path):**
  - `id` *(required, string)* — Valid 24-character MongoDB ObjectId of the order.
- **Validation Requirements:**
  - `id` must be a valid MongoDB ObjectId format.

### Example Request
```http
GET /api/orders/6762b2c8f1c2d3e4a5b69901 HTTP/1.1
Host: localhost:5000
```

### Success Status Codes & Example Response
- **`200 OK`**
```json
{
  "success": true,
  "data": {
    "_id": "6762b2c8f1c2d3e4a5b69901",
    "orderNumber": "FC-20261218-4821",
    "customer": {
      "fullName": "Aarav Sharma",
      "email": "aarav.sharma@example.com",
      "phone": "+1 555-234-5678",
      "shippingAddress": {
        "street": "42 Maplewood Avenue",
        "city": "Austin",
        "state": "TX",
        "postalCode": "78701",
        "country": "USA"
      }
    },
    "items": [
      {
        "productId": "6762a1b4f1c2d3e4a5b60001",
        "name": "FitCart Hex Rubber Dumbbell Pair (10 kg)",
        "unitPrice": 59.99,
        "quantity": 1,
        "lineTotal": 59.99
      }
    ],
    "subtotal": 59.99,
    "shippingFee": 5.99,
    "totalAmount": 65.98,
    "paymentMethod": "Mock Card",
    "paymentStatus": "Mock Paid",
    "orderStatus": "Confirmed",
    "createdAt": "2026-12-18T11:30:00.000Z"
  }
}
```

### Error Status Codes
- **`400 Bad Request`:** Malformed order `id`.
- **`404 Not Found`:** Order not found.
- **`500 Internal Server Error`:** Database read failure.
