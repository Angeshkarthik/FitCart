import { describe, expect, it } from 'vitest';
import { PRODUCTS } from '../data/products';
import type { Product } from '../types/product';
import {
  addCartItem,
  calculateCartTotals,
  FREE_DELIVERY_THRESHOLD,
  isValidObjectId,
  parseStoredCart,
  readRawStoredCart,
  reconcileCartWithCatalog,
  removeCartItem,
  STANDARD_DELIVERY_CHARGE,
  updateCartItemQuantity,
} from '../utils/cartUtils';
import { PRODUCT_FALLBACK_IMAGE, resolveProductImage } from '../utils/productImages';

const sampleInStock: Product = {
  id: '6762a1b4f1c2d3e4a5b60001',
  sku: 'fc-str-001',
  name: 'Test Dumbbell',
  slug: 'test-dumbbell',
  description: 'Test product description.',
  price: 1000,
  category: 'Strength Training',
  imageUrl: '/test.jpg',
  stock: 3,
  featured: true,
  brand: 'FitCart',
};

const sampleSecond: Product = {
  ...sampleInStock,
  id: '6762a1b4f1c2d3e4a5b60002',
  sku: 'fc-acc-005',
  name: 'Test Belt',
  slug: 'test-belt',
  price: 1200,
  stock: 5,
};

const sampleOutOfStock: Product = {
  ...sampleInStock,
  id: '6762a1b4f1c2d3e4a5b60003',
  sku: 'fc-rec-013',
  name: 'Test OOS Item',
  slug: 'test-oos',
  stock: 0,
};

describe('cartUtils & productImages', () => {
  it('returns zero totals for an empty cart', () => {
    const totals = calculateCartTotals([]);
    expect(totals.itemCount).toBe(0);
    expect(totals.subtotal).toBe(0);
    expect(totals.deliveryCharge).toBe(0);
    expect(totals.totalAmount).toBe(0);
  });

  it('verifies delivery rules for 1000, 1998, 1999, and 2000 subtotals', () => {
    const t1000 = calculateCartTotals([{ product: sampleInStock, quantity: 1 }]);
    expect(t1000.deliveryCharge).toBe(STANDARD_DELIVERY_CHARGE);
    expect(t1000.totalAmount).toBe(1099);

    const t1998 = calculateCartTotals([
      { product: { ...sampleInStock, price: 1998 }, quantity: 1 },
    ]);
    expect(t1998.deliveryCharge).toBe(99);
    expect(t1998.totalAmount).toBe(2097);

    const t1999 = calculateCartTotals([
      { product: { ...sampleInStock, price: 1999 }, quantity: 1 },
    ]);
    expect(t1999.deliveryCharge).toBe(0);
    expect(t1999.totalAmount).toBe(1999);

    const t2000 = calculateCartTotals([{ product: sampleInStock, quantity: 2 }]);
    expect(t2000.deliveryCharge).toBe(0);
    expect(t2000.totalAmount).toBe(2000);
    expect(t2000.amountToFreeDelivery).toBe(0);
    expect(t1000.amountToFreeDelivery).toBe(FREE_DELIVERY_THRESHOLD - 1000);
  });

  it('merges duplicate product additions instead of creating duplicate rows', () => {
    const first = addCartItem([], sampleInStock, 1);
    const second = addCartItem(first.items, sampleInStock, 1);

    expect(second.items).toHaveLength(1);
    expect(second.items[0].quantity).toBe(2);
    expect(second.error).toBeUndefined();
  });

  it('prevents adding more than available stock or out-of-stock products', () => {
    const oos = addCartItem([], sampleOutOfStock, 1);
    expect(oos.items).toHaveLength(0);
    expect(oos.error).toBeDefined();

    const maxed = addCartItem([{ product: sampleInStock, quantity: 3 }], sampleInStock, 1);
    expect(maxed.items[0].quantity).toBe(3);
    expect(maxed.error).toContain('Maximum available stock');
  });

  it('enforces minimum quantity of 1 and maximum of stock on updates', () => {
    const initial = [{ product: sampleInStock, quantity: 2 }];

    const belowMin = updateCartItemQuantity(initial, sampleInStock.id, 0);
    expect(belowMin.items[0].quantity).toBe(2);
    expect(belowMin.error).toContain('less than 1');

    const aboveMax = updateCartItemQuantity(initial, sampleInStock.id, 4);
    expect(aboveMax.items[0].quantity).toBe(2);
    expect(aboveMax.error).toContain('Only 3');

    const fractional = updateCartItemQuantity(initial, sampleInStock.id, 1.5);
    expect(fractional.items[0].quantity).toBe(2);
    expect(fractional.error).toContain('whole number');

    const valid = updateCartItemQuantity(initial, sampleInStock.id, 3);
    expect(valid.items[0].quantity).toBe(3);
    expect(valid.error).toBeUndefined();
  });

  it('removes an item from the cart', () => {
    const items = [
      { product: sampleInStock, quantity: 1 },
      { product: sampleSecond, quantity: 2 },
    ];
    const next = removeCartItem(items, sampleInStock.id);
    expect(next).toHaveLength(1);
    expect(next[0].product.id).toBe(sampleSecond.id);
  });

  it('safely parses corrupt and valid localStorage cart data without static catalog', () => {
    expect(readRawStoredCart('{bad json')).toEqual([]);
    expect(readRawStoredCart('null')).toEqual([]);

    const firstCatalogProduct = PRODUCTS[0];
    const validRaw = JSON.stringify([
      { product: firstCatalogProduct, quantity: 2 },
      { product: { id: 'non-existent-id', name: 'Ghost', price: 100, stock: 5 }, quantity: 3 },
      { product: firstCatalogProduct, quantity: 999 },
    ]);
    const parsed = parseStoredCart(validRaw, PRODUCTS);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].quantity).toBe(firstCatalogProduct.stock);
  });

  it('migrates Phase 2 SKU-based cart items, updates price/stock, and reports discontinued items', () => {
    const phase2Stored = [
      { product: { ...sampleInStock, id: 'fc-str-001', price: 900 }, quantity: 5 },
      {
        product: {
          ...sampleSecond,
          id: 'discontinued-sku',
          sku: 'discontinued-sku',
          slug: 'discontinued-item',
          name: 'Old Straps',
        },
        quantity: 1,
      },
    ];

    const reconciled = reconcileCartWithCatalog(phase2Stored, [sampleInStock, sampleSecond]);
    expect(reconciled.items).toHaveLength(1);
    expect(reconciled.items[0].product.id).toBe(sampleInStock.id);
    expect(reconciled.items[0].product.price).toBe(1000);
    expect(reconciled.items[0].quantity).toBe(3);
    expect(reconciled.notices.some((n) => n.includes('Price for'))).toBe(true);
    expect(reconciled.notices.some((n) => n.includes('Quantity for'))).toBe(true);
    expect(reconciled.notices.some((n) => n.includes('no longer available'))).toBe(true);
  });

  it('maps known product image keys and falls back on unknown keys', () => {
    const resolved = resolveProductImage('adjustable-dumbbells.jpg');
    expect(resolved).toBeTruthy();
    expect(resolved).not.toBe(PRODUCT_FALLBACK_IMAGE);

    expect(resolveProductImage('nonexistent-image.png')).toBe(PRODUCT_FALLBACK_IMAGE);
    expect(resolveProductImage(undefined)).toBe(PRODUCT_FALLBACK_IMAGE);
  });

  it('validates 24-hex MongoDB ObjectIds and rejects legacy SKU IDs', () => {
    expect(isValidObjectId('6762a1b4f1c2d3e4a5b60001')).toBe(true);
    expect(isValidObjectId('fc-str-001')).toBe(false);
    expect(isValidObjectId('')).toBe(false);
    expect(isValidObjectId('not-an-object-id')).toBe(false);
  });
});
