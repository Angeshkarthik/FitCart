import type { Types } from 'mongoose';
import { Order, type IOrderItem, type OrderDocument, type PaymentStatus } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { calculateTotals } from '../utils/calculateTotals.js';
import { generateOrderNumber } from '../utils/generateOrderNumber.js';
import type { CreateOrderInput } from '../validators/orderValidator.js';

export interface SafeOrderConfirmation {
  _id: Types.ObjectId;
  orderNumber: string;
  customer: {
    fullName: string;
    city: string;
    state: string;
  };
  items: IOrderItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  orderStatus: string;
  createdAt?: Date;
}

export function toSafeOrderConfirmation(order: OrderDocument): SafeOrderConfirmation {
  return {
    _id: order._id as Types.ObjectId,
    orderNumber: order.orderNumber,
    customer: {
      fullName: order.customer.fullName,
      city: order.customer.city,
      state: order.customer.state,
    },
    items: order.items,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    createdAt: order.createdAt,
  };
}

/**
 * Creates a mock order using authoritative MongoDB prices, merges duplicate items,
 * enforces available stock, and rolls back stock decrements if a later step fails.
 */
export async function createMockOrder(
  input: CreateOrderInput,
): Promise<SafeOrderConfirmation> {
  // 1. Merge duplicate productId entries safely
  const mergedQuantities = new Map<string, number>();
  for (const item of input.items) {
    const current = mergedQuantities.get(item.productId) ?? 0;
    mergedQuantities.set(item.productId, current + item.quantity);
  }

  const productIds = Array.from(mergedQuantities.keys());
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  });

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  // 2. Verify all requested products exist
  for (const productId of productIds) {
    if (!productMap.has(productId)) {
      throw new AppError(404, `Product not found: ${productId}`);
    }
  }

  // 3. Pre-check stock availability before mutating inventory
  for (const [productId, quantity] of mergedQuantities.entries()) {
    const product = productMap.get(productId)!;
    if (product.stock < quantity) {
      throw new AppError(
        409,
        `Insufficient stock for ${product.name}. Available: ${product.stock}, requested: ${quantity}`,
      );
    }
  }

  // 4. Calculate authoritative prices and delivery fee in integer paise
  const orderedEntries = productIds.map((id) => ({
    product: productMap.get(id)!,
    quantity: mergedQuantities.get(id)!,
  }));

  const totals = calculateTotals(
    orderedEntries.map((entry) => ({
      unitPriceRupees: entry.product.price,
      quantity: entry.quantity,
    })),
  );

  const orderItems: IOrderItem[] = orderedEntries.map((entry, idx) => ({
    productId: entry.product._id as Types.ObjectId,
    productName: entry.product.name,
    unitPrice: totals.lines[idx].unitPrice,
    quantity: entry.quantity,
    lineTotal: totals.lines[idx].lineTotal,
  }));

  // 5. Atomically decrement stock with compensation rollback on failure
  const decremented: Array<{ productId: string; quantity: number }> = [];

  const rollbackStock = async () => {
    for (const entry of decremented) {
      await Product.updateOne(
        { _id: entry.productId },
        { $inc: { stock: entry.quantity } },
      );
    }
  };

  try {
    for (const entry of orderedEntries) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: entry.product._id,
          isActive: true,
          stock: { $gte: entry.quantity },
        },
        { $inc: { stock: -entry.quantity } },
        { returnDocument: 'after' },
      );

      if (!updated) {
        await rollbackStock();
        throw new AppError(
          409,
          `Insufficient stock for ${entry.product.name}`,
        );
      }

      decremented.push({
        productId: String(entry.product._id),
        quantity: entry.quantity,
      });
    }

    const paymentStatus: PaymentStatus =
      input.paymentMethod === 'Cash on Delivery' ? 'Pending (Mock COD)' : 'Mock Paid';

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: input.customer,
      items: orderItems,
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      totalAmount: totals.totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus,
      orderStatus: 'Confirmed',
    });

    return toSafeOrderConfirmation(order);
  } catch (err) {
    if (decremented.length > 0 && !(err instanceof AppError && err.statusCode === 409)) {
      await rollbackStock();
    }
    throw err;
  }
}

export async function getOrderById(id: string): Promise<SafeOrderConfirmation> {
  const order = await Order.findById(id);
  if (!order) {
    throw new AppError(404, 'Order not found');
  }
  return toSafeOrderConfirmation(order);
}
