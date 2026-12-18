import { describe, expect, it } from 'vitest';
import type { CheckoutFormValues } from '../types/cart';
import { validateCheckoutForm } from '../utils/validation';

const validForm: CheckoutFormValues = {
  fullName: '  Aarav Sharma ',
  email: ' aarav.sharma@example.com ',
  phone: '9876543210',
  street: '42 Indiranagar 100 Feet Road',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
  paymentMethod: 'Mock Card',
};

describe('validateCheckoutForm', () => {
  it('accepts valid Indian checkout details with surrounding whitespace', () => {
    const errors = validateCheckoutForm(validForm);
    expect(errors).toEqual({});
  });

  it('accepts +91 prefixed Indian phone numbers', () => {
    const errors = validateCheckoutForm({ ...validForm, phone: '+91 98765 43210' });
    expect(errors).toEqual({});
  });

  it('rejects empty required fields', () => {
    const errors = validateCheckoutForm({
      fullName: '   ',
      email: '',
      phone: '',
      street: '',
      city: '',
      state: '',
      pinCode: '',
      paymentMethod: 'Mock Card',
    });

    expect(errors.fullName).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.phone).toBeDefined();
    expect(errors.street).toBeDefined();
    expect(errors.city).toBeDefined();
    expect(errors.state).toBeDefined();
    expect(errors.pinCode).toBeDefined();
  });

  it('rejects invalid email, phone, and PIN codes', () => {
    const errors = validateCheckoutForm({
      ...validForm,
      email: 'invalid-email',
      phone: '12345',
      pinCode: '056001',
    });

    expect(errors.email).toContain('valid email');
    expect(errors.phone).toContain('10-digit Indian mobile');
    expect(errors.pinCode).toContain('6-digit Indian PIN');
  });
});
