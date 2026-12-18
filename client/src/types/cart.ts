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

export interface MockOrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  imageUrl: string;
}

export interface MockOrder {
  orderReference: string;
  isDemoOrder: true;
  customer: CheckoutFormValues;
  items: MockOrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}
