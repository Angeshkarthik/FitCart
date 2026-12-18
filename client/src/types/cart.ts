import type { Product } from './product';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
}

export type PaymentMethod = 'Mock Card' | 'Cash on Delivery';

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: PaymentMethod;
}

export type CheckoutFormErrors = Partial<Record<keyof CheckoutFormValues, string>>;

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderConfirmationData {
  _id: string;
  orderNumber: string;
  customer: {
    fullName: string;
    city: string;
    state: string;
  };
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt?: string;
}
