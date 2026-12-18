import type { CartItem, CartTotals } from '../types/cart';
import type { Product } from '../types/product';

export const FREE_DELIVERY_THRESHOLD = 1999;
export const STANDARD_DELIVERY_CHARGE = 99;

export interface CartMutationResult {
  items: CartItem[];
  error?: string;
}

/**
 * Computes item count, subtotal, delivery charge, and grand total.
 * Empty carts return zero for all monetary values.
 */
export function calculateCartTotals(items: CartItem[]): CartTotals {
  if (items.length === 0) {
    return {
      itemCount: 0,
      subtotal: 0,
      deliveryCharge: 0,
      totalAmount: 0,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
      amountToFreeDelivery: FREE_DELIVERY_THRESHOLD,
    };
  }

  let itemCount = 0;
  let subtotal = 0;

  for (const item of items) {
    const validQty = Number.isInteger(item.quantity) && item.quantity > 0 ? item.quantity : 0;
    itemCount += validQty;
    subtotal += item.product.price * validQty;
  }

  const deliveryCharge =
    subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;
  const totalAmount = subtotal + deliveryCharge;
  const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    deliveryCharge,
    totalAmount,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery,
  };
}

/**
 * Adds a product to the cart or increments its existing row without creating duplicates.
 * Enforces minimum quantity of 1 and maximum quantity equal to available stock.
 */
export function addCartItem(
  items: CartItem[],
  product: Product,
  quantityToAdd = 1,
): CartMutationResult {
  if (product.stock <= 0) {
    return {
      items,
      error: `${product.name} is currently out of stock.`,
    };
  }

  if (!Number.isInteger(quantityToAdd) || quantityToAdd < 1) {
    return {
      items,
      error: 'Quantity must be a whole number of at least 1.',
    };
  }

  const existingIndex = items.findIndex((item) => item.product.id === product.id);

  if (existingIndex === -1) {
    const clampedQty = Math.min(quantityToAdd, product.stock);
    const error =
      quantityToAdd > product.stock
        ? `Only ${product.stock} unit(s) of ${product.name} available in stock.`
        : undefined;
    return {
      items: [...items, { product, quantity: clampedQty }],
      error,
    };
  }

  const existing = items[existingIndex];
  const requestedTotal = existing.quantity + quantityToAdd;

  if (existing.quantity >= product.stock) {
    return {
      items,
      error: `Maximum available stock (${product.stock}) reached for ${product.name}.`,
    };
  }

  const nextQuantity = Math.min(requestedTotal, product.stock);
  const nextItems = items.map((item, idx) =>
    idx === existingIndex ? { ...item, product, quantity: nextQuantity } : item,
  );

  return {
    items: nextItems,
    error:
      requestedTotal > product.stock
        ? `Adjusted to maximum available stock (${product.stock}) for ${product.name}.`
        : undefined,
  };
}

/**
 * Updates an existing cart item quantity while enforcing 1 <= quantity <= stock.
 */
export function updateCartItemQuantity(
  items: CartItem[],
  productId: string,
  nextQuantity: number,
): CartMutationResult {
  if (!Number.isInteger(nextQuantity)) {
    return {
      items,
      error: 'Quantity must be a whole number.',
    };
  }

  if (nextQuantity < 1) {
    return {
      items,
      error: 'Quantity cannot be less than 1. Use Remove to delete an item.',
    };
  }

  const target = items.find((item) => item.product.id === productId);
  if (!target) {
    return { items };
  }

  if (nextQuantity > target.product.stock) {
    return {
      items,
      error: `Only ${target.product.stock} unit(s) available in stock.`,
    };
  }

  return {
    items: items.map((item) =>
      item.product.id === productId ? { ...item, quantity: nextQuantity } : item,
    ),
  };
}

/**
 * Removes an item completely from the cart.
 */
export function removeCartItem(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

/**
 * Safely parses persisted cart JSON from localStorage and reconciles against catalog stock.
 */
export function parseStoredCart(raw: string | null, catalog: Product[]): CartItem[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const catalogMap = new Map(catalog.map((p) => [p.id, p]));
    const merged = new Map<string, CartItem>();

    for (const entry of parsed) {
      if (typeof entry !== 'object' || entry === null) continue;
      const record = entry as { product?: { id?: unknown }; productId?: unknown; quantity?: unknown };
      const id =
        typeof record.product?.id === 'string'
          ? record.product.id
          : typeof record.productId === 'string'
            ? record.productId
            : null;
      const qty = typeof record.quantity === 'number' ? record.quantity : NaN;

      if (!id || !Number.isInteger(qty) || qty < 1) continue;
      const liveProduct = catalogMap.get(id);
      if (!liveProduct || liveProduct.stock <= 0) continue;

      const existing = merged.get(id);
      const combinedQty = (existing ? existing.quantity : 0) + qty;
      merged.set(id, {
        product: liveProduct,
        quantity: Math.min(combinedQty, liveProduct.stock),
      });
    }

    return Array.from(merged.values());
  } catch {
    return [];
  }
}
