import { describe, expect, it } from 'vitest';
import { PRODUCTS } from '../data/products';
import type { Product } from '../types/product';
import {
  addCartItem,
  calculateCartTotals,
  FREE_DELIVERY_THRESHOLD,
  parseStoredCart,
  removeCartItem,
  STANDARD_DELIVERY_CHARGE,
  updateCartItemQuantity,
} from '../utils/cartUtils';

const sampleInStock: Product = {
  id: 'test-1',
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
  id: 'test-2',
  name: 'Test Belt',
  slug: 'test-belt',
  price: 1200,
  stock: 5,
};

const sampleOutOfStock: Product = {
  ...sampleInStock,
  id: 'test-oos',
  name: 'Test OOS Item',
  slug: 'test-oos',
  stock: 0,
};

describe('cartUtils', () => {
  it('returns zero totals for an empty cart', () => {
    const totals = calculateCartTotals([]);
    expect(totals.itemCount).toBe(0);
    expect(totals.subtotal).toBe(0);
    expect(totals.deliveryCharge).toBe(0);
    expect(totals.totalAmount).toBe(0);
  });

  it('applies standard delivery charge below the free delivery threshold', () => {
    const totals = calculateCartTotals([{ product: sampleInStock, quantity: 1 }]);
    expect(totals.subtotal).toBe(1000);
    expect(totals.deliveryCharge).toBe(STANDARD_DELIVERY_CHARGE);
    expect(totals.totalAmount).toBe(1000 + STANDARD_DELIVERY_CHARGE);
    expect(totals.amountToFreeDelivery).toBe(FREE_DELIVERY_THRESHOLD - 1000);
  });

  it('unlocks free delivery at or above the threshold', () => {
    const totals = calculateCartTotals([{ product: sampleInStock, quantity: 2 }]);
    expect(totals.subtotal).toBe(2000);
    expect(totals.deliveryCharge).toBe(0);
    expect(totals.totalAmount).toBe(2000);
    expect(totals.amountToFreeDelivery).toBe(0);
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

    const belowMin = updateCartItemQuantity(initial, 'test-1', 0);
    expect(belowMin.items[0].quantity).toBe(2);
    expect(belowMin.error).toContain('less than 1');

    const aboveMax = updateCartItemQuantity(initial, 'test-1', 4);
    expect(aboveMax.items[0].quantity).toBe(2);
    expect(aboveMax.error).toContain('Only 3');

    const fractional = updateCartItemQuantity(initial, 'test-1', 1.5);
    expect(fractional.items[0].quantity).toBe(2);
    expect(fractional.error).toContain('whole number');

    const valid = updateCartItemQuantity(initial, 'test-1', 3);
    expect(valid.items[0].quantity).toBe(3);
    expect(valid.error).toBeUndefined();
  });

  it('removes an item from the cart', () => {
    const items = [
      { product: sampleInStock, quantity: 1 },
      { product: sampleSecond, quantity: 2 },
    ];
    const next = removeCartItem(items, 'test-1');
    expect(next).toHaveLength(1);
    expect(next[0].product.id).toBe('test-2');
  });

  it('safely parses corrupt and valid localStorage cart data', () => {
    expect(parseStoredCart('{bad json', PRODUCTS)).toEqual([]);
    expect(parseStoredCart('null', PRODUCTS)).toEqual([]);

    const firstCatalogProduct = PRODUCTS[0];
    const validRaw = JSON.stringify([
      { product: { id: firstCatalogProduct.id }, quantity: 2 },
      { product: { id: 'non-existent-id' }, quantity: 3 },
      { product: { id: firstCatalogProduct.id }, quantity: 999 },
    ]);
    const parsed = parseStoredCart(validRaw, PRODUCTS);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].quantity).toBe(firstCatalogProduct.stock);
  });
});
