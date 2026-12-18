import mongoose from 'mongoose';
import { z } from 'zod';
import { PAYMENT_METHODS } from '../models/Order.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;

export function normalizeIndianPhone(rawPhone: string): string {
  const cleaned = rawPhone.trim().replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+91')) return cleaned.slice(3);
  if (cleaned.startsWith('91') && cleaned.length === 12) return cleaned.slice(2);
  if (cleaned.startsWith('0') && cleaned.length === 11) return cleaned.slice(1);
  return cleaned;
}

const customerInputSchema = z
  .object({
    fullName: z
      .string({ error: 'Full name is required' })
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name cannot exceed 100 characters'),
    email: z
      .string({ error: 'Email address is required' })
      .trim()
      .toLowerCase()
      .regex(EMAIL_REGEX, 'Enter a valid email address'),
    phone: z
      .string({ error: 'Phone number is required' })
      .trim()
      .transform(normalizeIndianPhone)
      .refine((val) => /^[6-9][0-9]{9}$/.test(val), {
        message: 'Enter a valid 10-digit Indian mobile number',
      }),
    address: z.string().trim().optional(),
    street: z.string().trim().optional(),
    city: z
      .string({ error: 'City is required' })
      .trim()
      .min(2, 'City must be at least 2 characters')
      .max(100, 'City cannot exceed 100 characters'),
    state: z
      .string({ error: 'State is required' })
      .trim()
      .min(2, 'State must be at least 2 characters')
      .max(100, 'State cannot exceed 100 characters'),
    pinCode: z
      .string({ error: 'PIN code is required' })
      .trim()
      .regex(INDIAN_PIN_REGEX, 'Enter a valid 6-digit Indian PIN code'),
  })
  .superRefine((val, ctx) => {
    const resolvedAddress = val.address || val.street || '';
    if (!resolvedAddress) {
      ctx.addIssue({
        code: 'custom',
        path: ['address'],
        message: 'Delivery address is required',
      });
    } else if (resolvedAddress.length < 5) {
      ctx.addIssue({
        code: 'custom',
        path: ['address'],
        message: 'Delivery address must be at least 5 characters',
      });
    } else if (resolvedAddress.length > 200) {
      ctx.addIssue({
        code: 'custom',
        path: ['address'],
        message: 'Delivery address cannot exceed 200 characters',
      });
    }
  })
  .transform((val) => ({
    fullName: val.fullName,
    email: val.email,
    phone: val.phone,
    address: (val.address || val.street)!,
    city: val.city,
    state: val.state,
    pinCode: val.pinCode,
  }));

const orderItemInputSchema = z.object({
  productId: z
    .string({ error: 'Product ID is required' })
    .trim()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), {
      message: 'Invalid productId format',
    }),
  quantity: z
    .number({ error: 'Quantity must be a number' })
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1')
    .max(100, 'Quantity per item cannot exceed 100'),
});

export const createOrderSchema = z.object({
  customer: customerInputSchema,
  items: z
    .array(orderItemInputSchema, { error: 'Order items are required' })
    .min(1, 'Cart cannot be empty')
    .max(50, 'Order cannot contain more than 50 line items'),
  paymentMethod: z.enum(PAYMENT_METHODS, {
    error: 'Invalid mock payment method',
  }),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
