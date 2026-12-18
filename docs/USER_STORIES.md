# FitCart — User Stories

All user stories follow the standard Agile format:

> **As a** [type of user],  
> **I want to** [perform an action],  
> **So that** [I receive a benefit].

Priority levels used:
- **High:** Core MVP functionality required for the end-to-end shopping flow.
- **Medium:** Important supporting functionality that improves usability or data reliability.
- **Low:** Nice-to-have enhancement within MVP boundaries.

---

## Product Discovery & Browsing

### US-01: Browse Responsive Product Listing
- **Priority:** High
- **Story:**  
  **As a** shopper,  
  **I want to** view a responsive list of gym and fitness accessories on the home/catalog page,  
  **So that** I can browse available items comfortably on any device (mobile, tablet, or desktop).

### US-02: View Product Details
- **Priority:** High
- **Story:**  
  **As a** shopper,  
  **I want to** click on a product to open its dedicated details page,  
  **So that** I can review its full description, specifications, price, and stock availability before adding it to my cart.

### US-03: Search Products by Keyword
- **Priority:** High
- **Story:**  
  **As a** shopper looking for a specific item,  
  **I want to** type a keyword into a search bar,  
  **So that** I can quickly find matching fitness accessories without scrolling through the entire catalog.

### US-04: Filter Products by Category
- **Priority:** High
- **Story:**  
  **As a** shopper interested in a particular type of gear,  
  **I want to** filter products by category (Dumbbells, Resistance Bands, Gym Gloves, Lifting Belts, Gym Bags, Water Bottles),  
  **So that** I can compare relevant products easily.

---

## Shopping Cart Management

### US-05: Add Product to Cart
- **Priority:** High
- **Story:**  
  **As a** shopper,  
  **I want to** add a fitness accessory to my shopping cart from the listing or product details page,  
  **So that** I can collect items I intend to purchase.

### US-06: Update Cart Item Quantities
- **Priority:** High
- **Story:**  
  **As a** shopper,  
  **I want to** increase or decrease the quantity of an item in my cart,  
  **So that** I can buy the exact number of units I need within available stock limits.

### US-07: Remove Item from Cart
- **Priority:** High
- **Story:**  
  **As a** shopper,  
  **I want to** remove an item from my cart,  
  **So that** I do not accidentally purchase something I no longer want.

### US-08: View Dynamic Cart Count, Subtotal, and Total
- **Priority:** High
- **Story:**  
  **As a** shopper,  
  **I want to** see my cart item count, subtotal, mock shipping fee, and total update automatically whenever my cart changes,  
  **So that** I always know how much my order will cost before checking out.

---

## Checkout & Order Confirmation

### US-09: Fill and Validate Checkout Form
- **Priority:** High
- **Story:**  
  **As a** shopper ready to buy,  
  **I want to** enter my contact and shipping details in a validated checkout form,  
  **So that** my delivery information is complete and errors are caught before submitting my order.

### US-10: Place a Mock Order with Server-Verified Totals
- **Priority:** High
- **Story:**  
  **As a** shopper,  
  **I want to** submit my validated checkout form and mock payment choice to create an order,  
  **So that** the system verifies stock, calculates authoritative prices on the server, and records my purchase safely.

### US-11: Receive Order Confirmation
- **Priority:** High
- **Story:**  
  **As a** shopper who just completed checkout,  
  **I want to** see an order confirmation page displaying my unique order ID, purchased items, total paid (mock), and mock delivery status,  
  **So that** I have proof and a clear summary of my completed order.

---

## Data Persistence & System Reliability

### US-12: Persist Products and Orders in the Database
- **Priority:** Medium
- **Story:**  
  **As a** shopper and system reviewer,  
  **I want** product catalog data and placed orders to be persisted in MongoDB,  
  **So that** product stock updates accurately and order confirmation details remain retrievable even after a page refresh.
