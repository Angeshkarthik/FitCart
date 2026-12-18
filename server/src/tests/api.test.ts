import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { seedProducts } from '../scripts/seedProducts.js';

const TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/fitcart_test';
const app = createApp('http://localhost:5173');

const validCustomer = {
  fullName: 'Demo Customer',
  email: 'demo@example.com',
  phone: '9876543210',
  address: '123 Example Street',
  city: 'Chennai',
  state: 'Tamil Nadu',
  pinCode: '600001',
};

describe('FitCart Backend REST API (fitcart_test)', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDatabase(TEST_MONGODB_URI);
    if (mongoose.connection.name !== 'fitcart_test') {
      throw new Error(
        `Refusing to run tests on non-test database: ${mongoose.connection.name}`,
      );
    }
  });

  beforeEach(async () => {
    await Order.deleteMany({});
    await Product.deleteMany({});
    await seedProducts();
  });

  afterAll(async () => {
    await Order.deleteMany({});
    await Product.deleteMany({});
    await disconnectDatabase();
  });

  describe('GET /api/health', () => {
    it('returns 200 and connected database status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        success: true,
        message: 'FitCart API is running',
        database: 'connected',
      });
    });

    it('returns 404 for unknown routes', async () => {
      const res = await request(app).get('/api/does-not-exist');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/products & GET /api/products/:id', () => {
    it('retrieves all 20 seeded products', async () => {
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(20);
      expect(res.body.data).toHaveLength(20);
    });

    it('retrieves a single product by valid MongoDB ObjectId', async () => {
      const listRes = await request(app).get('/api/products');
      const target = listRes.body.data[0];

      const res = await request(app).get(`/api/products/${target._id}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.sku).toBe(target.sku);
    });

    it('returns 400 for malformed product ID and 404 for unknown ObjectId', async () => {
      const badRes = await request(app).get('/api/products/not-an-object-id');
      expect(badRes.status).toBe(400);
      expect(badRes.body.success).toBe(false);

      const missingId = new mongoose.Types.ObjectId().toString();
      const missingRes = await request(app).get(`/api/products/${missingId}`);
      expect(missingRes.status).toBe(404);
      expect(missingRes.body.success).toBe(false);
    });

    it('supports case-insensitive search, category filtering, combined filters, and empty results', async () => {
      const searchRes = await request(app).get('/api/products?search=DUMBBELL');
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.count).toBeGreaterThanOrEqual(1);
      expect(searchRes.body.data[0].name).toMatch(/Dumbbell/i);

      const categoryRes = await request(app).get(
        '/api/products?category=Strength%20Training',
      );
      expect(categoryRes.status).toBe(200);
      expect(categoryRes.body.count).toBe(4);

      const combinedRes = await request(app).get(
        '/api/products?category=Gym%20Accessories&search=gloves',
      );
      expect(combinedRes.status).toBe(200);
      expect(combinedRes.body.count).toBe(1);
      expect(combinedRes.body.data[0].sku).toBe('fc-acc-006');

      const emptyRes = await request(app).get('/api/products?search=treadmillxyz');
      expect(emptyRes.status).toBe(200);
      expect(emptyRes.body.count).toBe(0);
      expect(emptyRes.body.data).toEqual([]);
    });

    it('sorts products by price ascending and descending', async () => {
      const ascRes = await request(app).get('/api/products?sort=price_asc');
      expect(ascRes.status).toBe(200);
      const ascPrices = ascRes.body.data.map((p: { price: number }) => p.price);
      expect(ascPrices).toEqual([...ascPrices].sort((a, b) => a - b));

      const descRes = await request(app).get('/api/products?sort=price_desc');
      expect(descRes.status).toBe(200);
      const descPrices = descRes.body.data.map((p: { price: number }) => p.price);
      expect(descPrices).toEqual([...descPrices].sort((a, b) => b - a));
    });
  });

  describe('POST /api/orders & GET /api/orders/:id', () => {
    it('creates a valid order, persists it, decrements stock, and retrieves safe confirmation', async () => {
      const band = await Product.findOne({ sku: 'fc-str-003' });
      expect(band).not.toBeNull();
      const initialStock = band!.stock;

      const createRes = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [{ productId: String(band!._id), quantity: 2 }],
          paymentMethod: 'mock',
        });

      expect(createRes.status).toBe(201);
      expect(createRes.body.success).toBe(true);
      expect(createRes.body.data.orderNumber).toMatch(/^FC-\d{8}-[A-F0-9]{8}$/);
      expect(createRes.body.data.subtotal).toBe(899 * 2);
      expect(createRes.body.data.shippingFee).toBe(99);
      expect(createRes.body.data.totalAmount).toBe(899 * 2 + 99);
      expect(createRes.body.data.paymentStatus).toBe('Mock Paid');
      expect(createRes.body.data.orderStatus).toBe('Confirmed');

      const updatedBand = await Product.findById(band!._id);
      expect(updatedBand!.stock).toBe(initialStock - 2);

      const savedOrder = await Order.findById(createRes.body.data._id);
      expect(savedOrder).not.toBeNull();
      expect(savedOrder!.customer.email).toBe('demo@example.com');

      const getRes = await request(app).get(
        `/api/orders/${createRes.body.data._id}`,
      );
      expect(getRes.status).toBe(200);
      expect(getRes.body.data.orderNumber).toBe(createRes.body.data.orderNumber);
      expect(getRes.body.data.items).toHaveLength(1);
      expect(getRes.body.data.items[0].productName).toBe(band!.name);
      // Verify private customer PII is not leaked on public order retrieval
      expect(getRes.body.data.customer.email).toBeUndefined();
      expect(getRes.body.data.customer.phone).toBeUndefined();
      expect(getRes.body.data.customer.address).toBeUndefined();
    });

    it('ignores client-side price manipulation and calculates prices from MongoDB', async () => {
      const dumbbell = await Product.findOne({ sku: 'fc-str-001' });

      const res = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [
            {
              productId: String(dumbbell!._id),
              quantity: 1,
              unitPrice: 1,
              price: 1,
              lineTotal: 1,
            },
          ],
          subtotal: 1,
          shippingFee: 0,
          totalAmount: 1,
          paymentMethod: 'Mock Card',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.items[0].unitPrice).toBe(4499);
      expect(res.body.data.subtotal).toBe(4499);
      expect(res.body.data.shippingFee).toBe(0);
      expect(res.body.data.totalAmount).toBe(4499);
    });

    it('merges duplicate product IDs safely and rejects when merged quantity exceeds stock', async () => {
      const dumbbell = await Product.findOne({ sku: 'fc-str-001' }); // stock: 6

      const okRes = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [
            { productId: String(dumbbell!._id), quantity: 2 },
            { productId: String(dumbbell!._id), quantity: 1 },
          ],
          paymentMethod: 'Mock Card',
        });

      expect(okRes.status).toBe(201);
      expect(okRes.body.data.items).toHaveLength(1);
      expect(okRes.body.data.items[0].quantity).toBe(3);

      const afterOk = await Product.findById(dumbbell!._id);
      expect(afterOk!.stock).toBe(3);

      const overRes = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [
            { productId: String(dumbbell!._id), quantity: 2 },
            { productId: String(dumbbell!._id), quantity: 2 },
          ],
          paymentMethod: 'Mock Card',
        });

      expect(overRes.status).toBe(409);
      const afterOver = await Product.findById(dumbbell!._id);
      expect(afterOver!.stock).toBe(3);
    });

    it('enforces exact delivery threshold boundaries (1998 -> 99, 1999 -> 0, 2000 -> 0)', async () => {
      const p1998 = await Product.create({
        sku: 'test-1998',
        name: 'Boundary Item 1998',
        slug: 'boundary-item-1998',
        description: 'Boundary test product priced at 1998 INR.',
        price: 1998,
        category: 'Gym Accessories',
        image: 'gym-gloves.jpg',
        stock: 10,
        featured: false,
      });
      const p1999 = await Product.create({
        sku: 'test-1999',
        name: 'Boundary Item 1999',
        slug: 'boundary-item-1999',
        description: 'Boundary test product priced at 1999 INR.',
        price: 1999,
        category: 'Gym Accessories',
        image: 'gym-gloves.jpg',
        stock: 10,
        featured: false,
      });
      const p2000 = await Product.create({
        sku: 'test-2000',
        name: 'Boundary Item 2000',
        slug: 'boundary-item-2000',
        description: 'Boundary test product priced at 2000 INR.',
        price: 2000,
        category: 'Gym Accessories',
        image: 'gym-gloves.jpg',
        stock: 10,
        featured: false,
      });

      const res1998 = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [{ productId: String(p1998._id), quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(res1998.status).toBe(201);
      expect(res1998.body.data.subtotal).toBe(1998);
      expect(res1998.body.data.shippingFee).toBe(99);
      expect(res1998.body.data.totalAmount).toBe(2097);

      const res1999 = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [{ productId: String(p1999._id), quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(res1999.status).toBe(201);
      expect(res1999.body.data.subtotal).toBe(1999);
      expect(res1999.body.data.shippingFee).toBe(0);
      expect(res1999.body.data.totalAmount).toBe(1999);

      const res2000 = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [{ productId: String(p2000._id), quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(res2000.status).toBe(201);
      expect(res2000.body.data.subtotal).toBe(2000);
      expect(res2000.body.data.shippingFee).toBe(0);
      expect(res2000.body.data.totalAmount).toBe(2000);
    });

    it('rejects empty cart, invalid customer/email/phone/PIN, invalid/unknown products, and bad quantities', async () => {
      const validProduct = await Product.findOne({ sku: 'fc-str-003' });
      const validId = String(validProduct!._id);

      // Empty cart
      const emptyCart = await request(app)
        .post('/api/orders')
        .send({ customer: validCustomer, items: [], paymentMethod: 'mock' });
      expect(emptyCart.status).toBe(400);

      // Missing customer fields
      const missingCustomer = await request(app)
        .post('/api/orders')
        .send({
          customer: { ...validCustomer, fullName: ' ' },
          items: [{ productId: validId, quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(missingCustomer.status).toBe(400);

      // Invalid email
      const badEmail = await request(app)
        .post('/api/orders')
        .send({
          customer: { ...validCustomer, email: 'not-an-email' },
          items: [{ productId: validId, quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(badEmail.status).toBe(400);

      // Invalid phone
      const badPhone = await request(app)
        .post('/api/orders')
        .send({
          customer: { ...validCustomer, phone: '12345' },
          items: [{ productId: validId, quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(badPhone.status).toBe(400);

      // Invalid PIN code
      const badPin = await request(app)
        .post('/api/orders')
        .send({
          customer: { ...validCustomer, pinCode: '060001' },
          items: [{ productId: validId, quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(badPin.status).toBe(400);

      // Invalid productId
      const badProductId = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [{ productId: 'bad-id', quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(badProductId.status).toBe(400);

      // Unknown product
      const unknownProduct = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [{ productId: new mongoose.Types.ObjectId().toString(), quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(unknownProduct.status).toBe(404);

      // Zero, negative, and fractional quantities
      for (const badQty of [0, -2, 1.5]) {
        const res = await request(app)
          .post('/api/orders')
          .send({
            customer: validCustomer,
            items: [{ productId: validId, quantity: badQty }],
            paymentMethod: 'mock',
          });
        expect(res.status).toBe(400);
      }

      // Insufficient stock (out-of-stock item fc-rec-013 has stock 0)
      const oosProduct = await Product.findOne({ sku: 'fc-rec-013' });
      const oosRes = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [{ productId: String(oosProduct!._id), quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(oosRes.status).toBe(409);

      // Unsafe MongoDB operator injection attempt
      const nosqlRes = await request(app)
        .post('/api/orders')
        .send({
          customer: { ...validCustomer, email: { $gt: '' } },
          items: [{ productId: validId, quantity: 1 }],
          paymentMethod: 'mock',
        });
      expect(nosqlRes.status).toBe(400);
    });

    it('rolls back already-decremented stock if a second item in the same order has insufficient stock', async () => {
      const inStock = await Product.findOne({ sku: 'fc-str-003' }); // stock 22
      const lowStock = await Product.findOne({ sku: 'fc-str-001' }); // stock 6
      const initialInStock = inStock!.stock;

      const res = await request(app)
        .post('/api/orders')
        .send({
          customer: validCustomer,
          items: [
            { productId: String(inStock!._id), quantity: 2 },
            { productId: String(lowStock!._id), quantity: 99 },
          ],
          paymentMethod: 'mock',
        });

      expect(res.status).toBe(409);
      const reloadedInStock = await Product.findById(inStock!._id);
      expect(reloadedInStock!.stock).toBe(initialInStock);
    });

    it('returns 400 for invalid order ID and 404 for unknown order ID', async () => {
      const badOrder = await request(app).get('/api/orders/not-valid-id');
      expect(badOrder.status).toBe(400);

      const unknownOrder = await request(app).get(
        `/api/orders/${new mongoose.Types.ObjectId().toString()}`,
      );
      expect(unknownOrder.status).toBe(404);
    });
  });
});
