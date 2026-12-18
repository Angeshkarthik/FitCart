import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, Loader2, ShoppingBag } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { ApiError } from '../services/api';
import { createOrder } from '../services/orderService';
import type { CheckoutFormErrors, CheckoutFormValues, PaymentMethod } from '../types/cart';
import { validateCheckoutForm } from '../utils/validation';
import { isValidObjectId } from '../utils/cartUtils';
import { OrderSummary } from '../components/OrderSummary';
import { formatCurrency } from '../utils/formatCurrency';

const INITIAL_FORM: CheckoutFormValues = {
  fullName: '',
  email: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  pinCode: '',
  paymentMethod: 'Mock Card',
};

const BACKEND_FIELD_MAP: Record<string, keyof CheckoutFormValues> = {
  'customer.fullName': 'fullName',
  'customer.email': 'email',
  'customer.phone': 'phone',
  'customer.address': 'street',
  'customer.street': 'street',
  'customer.city': 'city',
  'customer.state': 'state',
  'customer.pinCode': 'pinCode',
  paymentMethod: 'paymentMethod',
};

export function Checkout() {
  const { items, totals, syncNotices, clearCart, syncCartWithCatalog } = useCart();
  const navigate = useNavigate();

  const [formValues, setFormValues] = useState<CheckoutFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        {syncNotices.length > 0 && (
          <div
            role="status"
            className="mb-8 border border-neutral-300 bg-neutral-50 px-4 py-3 text-left text-xs text-neutral-700"
          >
            <ul className="list-disc space-y-1 pl-4">
              {syncNotices.map((notice, idx) => (
                <li key={idx}>{notice}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="mx-auto flex h-16 w-16 items-center justify-center border border-neutral-200 bg-neutral-100">
          <ShoppingBag className="h-7 w-7 text-neutral-700" />
        </div>
        <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-neutral-950 uppercase">
          Checkout Unavailable
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-neutral-600">
          Your shopping bag is currently empty. Add at least one item before proceeding to
          checkout.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-flex items-center gap-2 bg-neutral-950 px-7 py-3.5 text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-neutral-800"
        >
          Browse Equipment
        </Link>
      </div>
    );
  }

  const updateField = <K extends keyof CheckoutFormValues>(
    field: K,
    value: CheckoutFormValues[K],
  ) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);

    const validationErrors = validateCheckoutForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      let checkoutItems = items;
      const needsCatalogSync = checkoutItems.some(
        (item) => !isValidObjectId(item.product.id),
      );

      if (needsCatalogSync) {
        const syncResult = await syncCartWithCatalog();
        checkoutItems = syncResult.items;

        if (!syncResult.synced) {
          setSubmitError(
            'Unable to verify your bag items with the FitCart server right now. Your bag has been preserved—please try again.',
          );
          return;
        }

        if (checkoutItems.length === 0) {
          setSubmitError(
            'Previously saved items in your bag are no longer available. Please add available items before checking out.',
          );
          return;
        }
      }

      const order = await createOrder(checkoutItems, formValues);
      clearCart();
      navigate(`/order-confirmation/${encodeURIComponent(order._id)}`, {
        state: { order },
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors && err.errors.length > 0) {
          const mappedErrors: CheckoutFormErrors = {};
          for (const fieldErr of err.errors) {
            const targetField = BACKEND_FIELD_MAP[fieldErr.field];
            if (targetField) {
              mappedErrors[targetField] = fieldErr.message;
            }
          }
          if (Object.keys(mappedErrors).length > 0) {
            setErrors((prev) => ({ ...prev, ...mappedErrors }));
          }
        }

        if (err.status === 409) {
          void syncCartWithCatalog();
        }

        setSubmitError(err.message);
      } else {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'Unable to complete checkout. Your bag items have been preserved.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError?: string) =>
    `mt-1.5 w-full border px-3.5 py-2.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none ${
      hasError
        ? 'border-red-500 bg-red-50/40 focus:border-red-600'
        : 'border-neutral-300 bg-white focus:border-neutral-950'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-neutral-600 uppercase transition-colors hover:text-neutral-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Bag
      </Link>

      <div className="mt-4 border-b border-neutral-200 pb-6">
        <p className="text-xs font-bold tracking-widest text-neutral-500 uppercase">
          Guest Checkout
        </p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-neutral-950 uppercase sm:text-5xl">
          Checkout
        </h1>
      </div>

      {/* Simulated Payment & Delivery Notice */}
      <div className="mt-6 flex items-start gap-3 border border-neutral-300 bg-neutral-50 px-4 py-3 text-xs text-neutral-700 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950" />
        <p>
          <strong>Mock Payment &amp; Delivery:</strong> Final prices and stock are verified by
          the FitCart server and orders are saved in MongoDB. Payment and delivery flows remain
          simulated—no real card charges occur.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left: Customer & Delivery Form */}
        <div className="space-y-8 lg:col-span-7">
          <section className="border border-neutral-200 bg-white p-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-950 uppercase">
              Customer &amp; Delivery Details
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold tracking-wider text-neutral-700 uppercase"
                >
                  Full Name *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formValues.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Aarav Sharma"
                  className={inputClass(errors.fullName)}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold tracking-wider text-neutral-700 uppercase"
                >
                  Email Address *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formValues.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="aarav@example.com"
                  className={inputClass(errors.email)}
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-semibold tracking-wider text-neutral-700 uppercase"
                >
                  Phone Number *
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formValues.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="9876543210"
                  className={inputClass(errors.phone)}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.phone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="street"
                  className="block text-xs font-semibold tracking-wider text-neutral-700 uppercase"
                >
                  Delivery Address *
                </label>
                <input
                  id="street"
                  name="street"
                  type="text"
                  value={formValues.street}
                  onChange={(e) => updateField('street', e.target.value)}
                  placeholder="42 Indiranagar 100 Feet Road"
                  className={inputClass(errors.street)}
                />
                {errors.street && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.street}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="city"
                  className="block text-xs font-semibold tracking-wider text-neutral-700 uppercase"
                >
                  City *
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={formValues.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="Bengaluru"
                  className={inputClass(errors.city)}
                />
                {errors.city && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.city}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="state"
                  className="block text-xs font-semibold tracking-wider text-neutral-700 uppercase"
                >
                  State *
                </label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  value={formValues.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  placeholder="Karnataka"
                  className={inputClass(errors.state)}
                />
                {errors.state && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.state}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pinCode"
                  className="block text-xs font-semibold tracking-wider text-neutral-700 uppercase"
                >
                  PIN Code *
                </label>
                <input
                  id="pinCode"
                  name="pinCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={formValues.pinCode}
                  onChange={(e) => updateField('pinCode', e.target.value)}
                  placeholder="560038"
                  className={inputClass(errors.pinCode)}
                />
                {errors.pinCode && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.pinCode}</p>
                )}
              </div>
            </div>
          </section>

          {/* Mock Payment Selection */}
          <section className="border border-neutral-200 bg-white p-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-950 uppercase">
              Mock Payment Option
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Select a simulated payment mode. No card numbers or real payments are collected.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(['Mock Card', 'Cash on Delivery'] as PaymentMethod[]).map((method) => {
                const selected = formValues.paymentMethod === method;
                return (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-center gap-3 border p-4 transition-colors ${
                      selected
                        ? 'border-neutral-950 bg-neutral-50'
                        : 'border-neutral-300 bg-white hover:border-neutral-500'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={selected}
                      onChange={() => updateField('paymentMethod', method)}
                      className="h-4 w-4 accent-neutral-950"
                    />
                    <div>
                      <span className="block text-sm font-semibold text-neutral-950">
                        {method}
                      </span>
                      <span className="block text-xs text-neutral-500">
                        {method === 'Mock Card'
                          ? 'Instant simulated authorization'
                          : 'Mock pay-on-delivery flow'}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <OrderSummary totals={totals} title="ORDER SUMMARY">
            <div className="mb-5 divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-neutral-950">{product.name}</p>
                    <p className="text-xs text-neutral-500">Qty: {quantity}</p>
                  </div>
                  <span className="shrink-0 font-semibold text-neutral-950 tabular-nums">
                    {formatCurrency(product.price * quantity)}
                  </span>
                </div>
              ))}
            </div>

            {submitError && (
              <div
                role="alert"
                className="mb-4 border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 bg-neutral-950 px-6 py-3.5 text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-400"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting Order...
                </>
              ) : (
                'Place Order'
              )}
            </button>
          </OrderSummary>
        </div>
      </form>
    </div>
  );
}
