import { describe, expect, it } from 'vitest';
import { calculateTotals } from '../utils/calculateTotals.js';
import { generateOrderNumber } from '../utils/generateOrderNumber.js';

describe('calculateTotals (integer paise arithmetic)', () => {
  it('charges ₹99 delivery for ₹1,998 subtotal', () => {
    const result = calculateTotals([{ unitPriceRupees: 1998, quantity: 1 }]);
    expect(result.subtotal).toBe(1998);
    expect(result.shippingFee).toBe(99);
    expect(result.totalAmount).toBe(2097);
    expect(result.subtotalPaise).toBe(199800);
    expect(result.shippingFeePaise).toBe(9900);
    expect(result.totalAmountPaise).toBe(209700);
  });

  it('grants free delivery at exactly ₹1,999 subtotal', () => {
    const result = calculateTotals([{ unitPriceRupees: 1999, quantity: 1 }]);
    expect(result.subtotal).toBe(1999);
    expect(result.shippingFee).toBe(0);
    expect(result.totalAmount).toBe(1999);
  });

  it('grants free delivery at ₹2,000 subtotal', () => {
    const result = calculateTotals([{ unitPriceRupees: 1000, quantity: 2 }]);
    expect(result.subtotal).toBe(2000);
    expect(result.shippingFee).toBe(0);
    expect(result.totalAmount).toBe(2000);
  });
});

describe('generateOrderNumber', () => {
  it('generates unique unpredictable FitCart order numbers', () => {
    const a = generateOrderNumber();
    const b = generateOrderNumber();
    expect(a).toMatch(/^FC-\d{8}-[A-F0-9]{8}$/);
    expect(b).toMatch(/^FC-\d{8}-[A-F0-9]{8}$/);
    expect(a).not.toBe(b);
  });
});
