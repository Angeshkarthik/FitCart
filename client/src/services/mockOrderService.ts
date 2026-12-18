import type { CartItem, CheckoutFormValues, MockOrder } from '../types/cart';
import { calculateCartTotals } from '../utils/cartUtils';
import { sanitizeCheckoutValues } from '../utils/validation';

const DEMO_ORDERS_KEY = 'fitcart_demo_orders';

function generateMockOrderReference(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`;
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `FC-DEMO-${datePart}-${randomPart}`;
}

/**
 * Simulates order placement locally on the frontend during Phase 2.
 * In Phase 4, this service will be replaced by POST /api/orders.
 */
export async function createMockOrder(
  items: CartItem[],
  customer: CheckoutFormValues,
): Promise<MockOrder> {
  if (items.length === 0) {
    throw new Error('Cannot place an order with an empty cart.');
  }

  // Simulate brief async network latency for realistic UI feedback
  await new Promise((resolve) => setTimeout(resolve, 350));

  const cleanCustomer = sanitizeCheckoutValues(customer);
  const totals = calculateCartTotals(items);
  const orderReference = generateMockOrderReference();

  const order: MockOrder = {
    orderReference,
    isDemoOrder: true,
    customer: cleanCustomer,
    items: items.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      unitPrice: item.product.price,
      quantity: item.quantity,
      lineTotal: item.product.price * item.quantity,
      imageUrl: item.product.imageUrl,
    })),
    subtotal: totals.subtotal,
    deliveryCharge: totals.deliveryCharge,
    totalAmount: totals.totalAmount,
    paymentMethod: cleanCustomer.paymentMethod,
    paymentStatus:
      cleanCustomer.paymentMethod === 'Mock Card'
        ? 'Mock Card Authorized (Demo)'
        : 'Cash on Delivery (Demo)',
    orderStatus: 'Demo Order Confirmed (Not Saved to Database)',
    createdAt: new Date().toISOString(),
  };

  try {
    const existingRaw = sessionStorage.getItem(DEMO_ORDERS_KEY);
    const existing = existingRaw ? (JSON.parse(existingRaw) as Record<string, MockOrder>) : {};
    existing[order.orderReference] = order;
    sessionStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage errors in restricted environments
  }

  return order;
}

export function getStoredDemoOrder(orderReference: string): MockOrder | null {
  try {
    const existingRaw = sessionStorage.getItem(DEMO_ORDERS_KEY);
    if (!existingRaw) return null;
    const existing = JSON.parse(existingRaw) as Record<string, MockOrder>;
    return existing[orderReference] ?? null;
  } catch {
    return null;
  }
}
