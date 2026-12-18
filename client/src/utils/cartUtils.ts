import type { CartItem, CartTotals } from '../types/cart';
import type { Product } from '../types/product';
import { formatCurrency } from './formatCurrency';
import { resolveProductImage } from './productImages';

export const FREE_DELIVERY_THRESHOLD = 1999;
export const STANDARD_DELIVERY_CHARGE = 99;

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export function isValidObjectId(value: string): boolean {
  return OBJECT_ID_REGEX.test(value.trim());
}

export interface CartMutationResult {
  items: CartItem[];
  error?: string;
}

export interface CartReconcileResult {
  items: CartItem[];
  notices: string[];
  changed: boolean;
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
 * Reads persisted cart items safely from localStorage JSON without requiring a static catalog.
 * Preserves items during temporary backend unavailability.
 */
export function readRawStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const merged = new Map<string, CartItem>();

    for (const entry of parsed) {
      if (typeof entry !== 'object' || entry === null) continue;
      const record = entry as {
        product?: Partial<Product> & { id?: unknown; _id?: unknown; image?: unknown };
        quantity?: unknown;
      };

      const prod = record.product;
      const qty = typeof record.quantity === 'number' ? record.quantity : NaN;
      const resolvedId =
        typeof prod?.id === 'string'
          ? prod.id
          : typeof prod?._id === 'string'
            ? prod._id
            : null;

      if (
        !prod ||
        !resolvedId ||
        typeof prod.name !== 'string' ||
        typeof prod.price !== 'number' ||
        !Number.isFinite(prod.price) ||
        !Number.isInteger(qty) ||
        qty < 1
      ) {
        continue;
      }

      const safeStock =
        typeof prod.stock === 'number' && Number.isInteger(prod.stock) && prod.stock >= 0
          ? prod.stock
          : qty;

      const resolvedImage =
        typeof prod.imageKey === 'string'
          ? resolveProductImage(prod.imageKey)
          : typeof prod.image === 'string'
            ? resolveProductImage(prod.image)
            : typeof prod.imageUrl === 'string' && prod.imageUrl
              ? prod.imageUrl
              : resolveProductImage(undefined);

      const normalizedProduct: Product = {
        id: resolvedId,
        sku: typeof prod.sku === 'string' ? prod.sku : undefined,
        name: prod.name,
        slug: typeof prod.slug === 'string' ? prod.slug : resolvedId,
        description: typeof prod.description === 'string' ? prod.description : '',
        price: prod.price,
        category: prod.category ?? 'Gym Accessories',
        imageUrl: resolvedImage,
        imageKey: typeof prod.imageKey === 'string' ? prod.imageKey : undefined,
        stock: safeStock,
        featured: Boolean(prod.featured),
        brand: typeof prod.brand === 'string' ? prod.brand : 'FitCart',
        specifications: prod.specifications,
      };

      const existing = merged.get(normalizedProduct.id);
      const nextQty = (existing ? existing.quantity : 0) + qty;
      merged.set(normalizedProduct.id, {
        product: normalizedProduct,
        quantity: safeStock > 0 ? Math.min(nextQty, safeStock) : nextQty,
      });
    }

    return Array.from(merged.values());
  } catch {
    return [];
  }
}

/**
 * Reconciles persisted cart items (including Phase 2 SKU-based IDs) against the live
 * backend product catalog, refreshing prices/stock and reporting changes transparently.
 */
export function reconcileCartWithCatalog(
  storedItems: CartItem[],
  liveCatalog: Product[],
): CartReconcileResult {
  if (storedItems.length === 0) {
    return { items: [], notices: [], changed: false };
  }

  const byId = new Map(liveCatalog.map((p) => [p.id, p]));
  const bySku = new Map(
    liveCatalog.filter((p) => Boolean(p.sku)).map((p) => [p.sku!, p]),
  );
  const bySlug = new Map(liveCatalog.map((p) => [p.slug, p]));

  const reconciled = new Map<string, CartItem>();
  const notices: string[] = [];
  let changed = false;

  for (const entry of storedItems) {
    const oldProduct = entry.product;
    const liveProduct =
      byId.get(oldProduct.id) ??
      (oldProduct.sku ? bySku.get(oldProduct.sku) : undefined) ??
      bySku.get(oldProduct.id) ??
      bySlug.get(oldProduct.slug);

    if (!liveProduct) {
      changed = true;
      notices.push(
        `"${oldProduct.name}" is no longer available and was removed from your bag.`,
      );
      continue;
    }

    if (liveProduct.id !== oldProduct.id) {
      changed = true;
    }

    if (liveProduct.stock <= 0) {
      changed = true;
      notices.push(
        `"${liveProduct.name}" is currently out of stock and was removed from your bag.`,
      );
      continue;
    }

    if (liveProduct.price !== oldProduct.price) {
      changed = true;
      notices.push(
        `Price for "${liveProduct.name}" updated from ${formatCurrency(
          oldProduct.price,
        )} to ${formatCurrency(liveProduct.price)}.`,
      );
    }

    const existing = reconciled.get(liveProduct.id);
    const combinedQty = (existing ? existing.quantity : 0) + entry.quantity;
    const finalQty = Math.min(combinedQty, liveProduct.stock);

    if (combinedQty > liveProduct.stock) {
      changed = true;
      notices.push(
        `Quantity for "${liveProduct.name}" adjusted to ${liveProduct.stock} based on available stock.`,
      );
    }

    reconciled.set(liveProduct.id, {
      product: liveProduct,
      quantity: finalQty,
    });
  }

  return {
    items: Array.from(reconciled.values()),
    notices,
    changed,
  };
}

/**
 * Legacy helper kept for direct catalog parsing in tests.
 */
export function parseStoredCart(raw: string | null, catalog: Product[]): CartItem[] {
  const rawItems = readRawStoredCart(raw);
  return reconcileCartWithCatalog(rawItems, catalog).items;
}
