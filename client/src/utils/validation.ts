import type { CheckoutFormErrors, CheckoutFormValues } from '../types/cart';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;

export function normalizePhoneNumber(rawPhone: string): string {
  const trimmed = rawPhone.trim().replace(/[\s\-()]/g, '');
  if (trimmed.startsWith('+91')) {
    return trimmed.slice(3);
  }
  if (trimmed.startsWith('91') && trimmed.length === 12) {
    return trimmed.slice(2);
  }
  if (trimmed.startsWith('0') && trimmed.length === 11) {
    return trimmed.slice(1);
  }
  return trimmed;
}

export function sanitizeCheckoutValues(values: CheckoutFormValues): CheckoutFormValues {
  return {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    street: values.street.trim(),
    city: values.city.trim(),
    state: values.state.trim(),
    pinCode: values.pinCode.trim(),
    paymentMethod: values.paymentMethod,
  };
}

export function validateCheckoutForm(values: CheckoutFormValues): CheckoutFormErrors {
  const clean = sanitizeCheckoutValues(values);
  const errors: CheckoutFormErrors = {};

  if (!clean.fullName) {
    errors.fullName = 'Full name is required.';
  } else if (clean.fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!clean.email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(clean.email)) {
    errors.email = 'Enter a valid email address.';
  }

  const normalizedPhone = normalizePhoneNumber(clean.phone);
  if (!clean.phone) {
    errors.phone = 'Phone number is required.';
  } else if (!/^[6-9][0-9]{9}$/.test(normalizedPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (!clean.street) {
    errors.street = 'Delivery address is required.';
  } else if (clean.street.length < 5) {
    errors.street = 'Please enter a complete street/house address.';
  }

  if (!clean.city) {
    errors.city = 'City is required.';
  } else if (clean.city.length < 2) {
    errors.city = 'Enter a valid city name.';
  }

  if (!clean.state) {
    errors.state = 'State is required.';
  } else if (clean.state.length < 2) {
    errors.state = 'Enter a valid state name.';
  }

  if (!clean.pinCode) {
    errors.pinCode = 'PIN code is required.';
  } else if (!INDIAN_PIN_REGEX.test(clean.pinCode)) {
    errors.pinCode = 'Enter a valid 6-digit Indian PIN code.';
  }

  if (clean.paymentMethod !== 'Mock Card' && clean.paymentMethod !== 'Cash on Delivery') {
    errors.paymentMethod = 'Select a valid mock payment option.';
  }

  return errors;
}
