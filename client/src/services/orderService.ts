import type {
  CartItem,
  CheckoutFormValues,
  OrderConfirmationData,
} from '../types/cart';
import { isValidObjectId } from '../utils/cartUtils';
import { sanitizeCheckoutValues } from '../utils/validation';
import { apiRequest, ApiError } from './api';

interface OrderResponseEnvelope {
  success: boolean;
  message?: string;
  data: OrderConfirmationData;
}

/**
 * Submits customer details, product IDs, quantities, and mock payment method
 * to POST /api/orders. Prices and totals are always calculated by the backend.
 */
export async function createOrder(
  items: CartItem[],
  customer: CheckoutFormValues,
): Promise<OrderConfirmationData> {
  if (items.length === 0) {
    throw new ApiError({
      status: 400,
      message: 'Cannot place an order with an empty bag.',
    });
  }

  const hasInvalidProductId = items.some(
    (item) => !isValidObjectId(item.product.id),
  );
  if (hasInvalidProductId) {
    throw new ApiError({
      status: 400,
      message:
        'One or more items in your bag could not be matched to the live catalog. Please review your bag and try again.',
    });
  }

  const clean = sanitizeCheckoutValues(customer);

  const payload = {
    customer: {
      fullName: clean.fullName,
      email: clean.email,
      phone: clean.phone,
      address: clean.street,
      city: clean.city,
      state: clean.state,
      pinCode: clean.pinCode,
    },
    items: items.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
    })),
    paymentMethod: clean.paymentMethod,
  };

  const response = await apiRequest<OrderResponseEnvelope>('/orders', {
    method: 'POST',
    body: payload,
    timeoutMs: 12000,
  });

  if (!response.data || typeof response.data._id !== 'string') {
    throw new ApiError({
      message: 'Invalid order confirmation response received from server.',
    });
  }

  return response.data;
}

export async function getOrderById(
  id: string,
  signal?: AbortSignal,
): Promise<OrderConfirmationData> {
  const response = await apiRequest<OrderResponseEnvelope>(
    `/orders/${encodeURIComponent(id)}`,
    { signal },
  );

  if (!response.data || typeof response.data._id !== 'string') {
    throw new ApiError({
      message: 'Invalid order confirmation response received from server.',
    });
  }

  return response.data;
}
